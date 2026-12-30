const TOLERANCE = 5; // rupees, for rounding differences

const num = (v) => Number(v) || 0;
const round = (v) => Math.round(v * 100) / 100;
const total = (list, key) => round(list.reduce((t, r) => t + num(r[key]), 0));
const bucket = (rows) => ({ invoices: total(rows, 'invoices'), value: total(rows, 'value') });

const poStatus = (value, completed, pending) => {
  const invoiced = completed + pending;
  if (!invoiced) return 'NO_INVOICE';
  if (invoiced - value > TOLERANCE) return 'EXCESS';
  if (value - invoiced > TOLERANCE) return 'PARTLY_INVOICED';
  if (!pending) return 'COMPLETED';
  return completed ? 'PART_PENDING' : 'PENDING';
};

/** Turns the grouped database rows into the shape the screens use */
export const buildSummary = ({ filters, years, breakdown, totals, poRows, withoutPo }) => {
  const matched = totals.filter((t) => num(t.hasPo));
  const unmatched = totals.filter((t) => !num(t.hasPo));

  const pos = poRows.map((r) => {
    const value = num(r.value);
    const completed = num(r.completed);
    const pending = num(r.pending);
    return {
      poNumber: r.po_number,
      supplier: r.supplier,
      value,
      completed,
      pending,
      balance: round(value - completed - pending),
      status: poStatus(value, completed, pending),
    };
  });

  const value = total(pos, 'value');
  const undelivered = total(poRows, 'undelivered');

  return {
    filters: { ...filters, years },
    period: {
      from: totals.map((t) => t.firstDate).filter(Boolean).sort()[0] || null,
      to: totals.map((t) => t.lastDate).filter(Boolean).sort().at(-1) || null,
    },
    entries: { repeats: total(totals, 'repeats') },
    breakdown: breakdown.map((b) => ({
      plant: b.plant,
      project: b.project,
      fy: b.fy || 'Unknown',
      entries: num(b.entries),
      amount: num(b.amount),
      pendingEntries: num(b.pendingEntries),
      pendingAmount: num(b.pendingAmount),
    })),
    allInvoices: bucket(totals),
    poMaster: {
      totalPos: pos.length,
      lineItems: total(poRows, 'lineItems'),
      value,
      deliveredValue: round(value - undelivered),
      pendingDeliveryValue: undelivered,
    },
    reconciliation: { matched: bucket(matched), withoutPo: bucket(unmatched) },
    payment: {
      completed: bucket(matched.filter((t) => num(t.done))),
      pending: bucket(matched.filter((t) => !num(t.done))),
      excessPos: pos.filter((p) => p.status === 'EXCESS').length,
    },
    pos,
    invoicesWithoutPo: withoutPo.map((i) => ({
      poNumber: i.po_number,
      supplier: i.supplier_name,
      reference: i.reference,
      amount: num(i.amount),
      stage: i.stage,
    })),
  };
};