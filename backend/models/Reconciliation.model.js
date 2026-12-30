import db from '../db.js';

const CHUNK = 200;

const newValue = (column) => db.raw('VALUES(??)', [column]);

const upsert = async (trx, table, rows, keys, merge) => {
  for (let i = 0; i < rows.length; i += CHUNK) {
    await trx(table).insert(rows.slice(i, i + CHUNK)).onConflict(keys).merge(merge);
  }
};

/** WHERE clause for the project and financial year buttons */
const applyFilters = (query, alias, { project, fy }) => {
  if (project !== 'ALL') {
    query.whereIn(`${alias}.plant`, db('recon_plants').select('plant').where({ project }));
  }
  if (fy !== 'ALL') query.where(`${alias}.fy`, fy);
  return query;
};

const hasPo = function () {
  this.select(db.raw('1')).from('recon_po_items as p').whereRaw('p.po_number = i.po_number');
};

const Reconciliation = {
  // The upload order does not matter: "completed" is never downgraded to pending,
  // and a PO value with real GST is never replaced by an assumed one
  save: async (invoices, poItems) => {
    await db.transaction(async (trx) => {
      await upsert(trx, 'recon_invoices', invoices, ['invoice_key'], {
        stage: db.raw("IF(stage = 'completed', stage, VALUES(stage))"),
        plant: newValue('plant'),
        supplier_name: newValue('supplier_name'),
        posting_date: newValue('posting_date'),
        is_repeat: db.raw('GREATEST(is_repeat, VALUES(is_repeat))'),
      });

      const keepExact = (column) =>
        db.raw('IF(gst_assumed < VALUES(gst_assumed), ??, VALUES(??))', [column, column]);

      await upsert(trx, 'recon_po_items', poItems, ['po_number', 'item_no'], {
        plant: newValue('plant'),
        supplier_name: newValue('supplier_name'),
        document_date: newValue('document_date'),
        total_value: keepExact('total_value'),
        undelivered_value: keepExact('undelivered_value'),
        gst_assumed: db.raw('LEAST(gst_assumed, VALUES(gst_assumed))'), // keep last
      });
    });
  },

  getBreakdown: (filters) =>
    applyFilters(db('recon_invoices as i'), 'i', filters)
      .leftJoin('recon_plants as r', 'r.plant', 'i.plant')
      .select('i.plant', 'i.fy', db.raw("COALESCE(r.project, 'OTHER') AS project"))
      .select(db.raw(`
        SUM(i.stage = 'completed') AS entries,
        SUM(IF(i.stage = 'completed', i.amount, 0)) AS amount,
        SUM(i.stage <> 'completed') AS pendingEntries,
        SUM(IF(i.stage <> 'completed', i.amount, 0)) AS pendingAmount`))
      .groupBy('i.plant', 'i.fy', 'r.project')
      .orderBy(['project', 'i.plant', 'i.fy']),

  // Invoice totals split by "has a PO" and by stage; repeat rows are left out
  getInvoiceTotals: (filters) =>
    applyFilters(db('recon_invoices as i'), 'i', filters)
      .select(db.raw(`
        EXISTS (SELECT 1 FROM recon_po_items p WHERE p.po_number = i.po_number) AS hasPo,
        i.stage = 'completed' AS done,
        SUM(i.is_repeat = 0) AS invoices,
        SUM(IF(i.is_repeat = 0, i.amount, 0)) AS value,
        SUM(i.is_repeat) AS repeats,
        MIN(DATE_FORMAT(i.posting_date, '%Y-%m-%d')) AS firstDate,
        MAX(DATE_FORMAT(i.posting_date, '%Y-%m-%d')) AS lastDate`))
      .groupBy('hasPo', 'done'),

  getPos: (filters) => {
    const items = applyFilters(db('recon_po_items as p'), 'p', filters)
      .select('p.po_number')
      .max('p.supplier_name as supplier')
      .sum('p.total_value as value')
      .sum('p.undelivered_value as undelivered')
      .count('* as lineItems')
      .groupBy('p.po_number');

    const paid = db('recon_invoices')
      .select('po_number')
      .select(db.raw(`
        SUM(IF(stage = 'completed', amount, 0)) AS completed,
        SUM(IF(stage <> 'completed', amount, 0)) AS pending`))
      .where('is_repeat', 0)
      .whereIn('po_number', items.clone().clearSelect().select('p.po_number'))
      .groupBy('po_number');

    return db
      .from(items.as('po'))
      .leftJoin(paid.as('inv'), 'inv.po_number', 'po.po_number')
      .select('po.*', 'inv.completed', 'inv.pending')
      .orderBy('po.po_number');
  },

  getWithoutPo: (filters) =>
    applyFilters(db('recon_invoices as i'), 'i', filters)
      .where('i.is_repeat', 0)
      .whereNotExists(hasPo)
      .select('i.po_number', 'i.supplier_name', 'i.reference', 'i.amount', 'i.stage')
      .orderBy('i.amount', 'desc'),

  getYears: async (project) => {
    const filters = { project, fy: 'ALL' };
    const years = await applyFilters(db('recon_invoices as i'), 'i', filters)
      .select('i.fy')
      .union(applyFilters(db('recon_po_items as p'), 'p', filters).select('p.fy'));
    return years.map((y) => y.fy).filter(Boolean).sort();
  },

  isEmpty: async () =>
    !(await db('recon_invoices').first('id')) && !(await db('recon_po_items').first('id')),

  clear: async () => {
    await db.transaction(async (trx) => {
      await trx('recon_invoices').del();
      await trx('recon_po_items').del();
    });
  },
};

export default Reconciliation;