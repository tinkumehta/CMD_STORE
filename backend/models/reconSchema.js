import db from '../db.js';

const fyColumn = (date) => `fy VARCHAR(7) AS (CONCAT(YEAR(${date}) - (MONTH(${date}) < 4), '-',
      RIGHT(YEAR(${date}) - (MONTH(${date}) < 4) + 1, 2))) STORED`;

const TABLES = {
  recon_plants: `CREATE TABLE IF NOT EXISTS recon_plants (
    plant VARCHAR(10) PRIMARY KEY,
    project VARCHAR(20) NOT NULL,
    INDEX idx_project (project)
  )`,
  recon_invoices: `CREATE TABLE IF NOT EXISTS recon_invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_key VARCHAR(180) NOT NULL,
    plant VARCHAR(10) NOT NULL DEFAULT '',
    po_number VARCHAR(20) NOT NULL,
    supplier_name VARCHAR(150) NULL,
    reference VARCHAR(60) NULL,
    amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    stage ENUM('completed','inbox_pending','pending_approval') NOT NULL,
    is_repeat TINYINT(1) NOT NULL DEFAULT 0,
    posting_date DATE NULL,
    ${fyColumn('posting_date')},
    UNIQUE KEY uq_invoice (invoice_key),
    INDEX idx_breakdown (plant, fy, stage, amount),
    INDEX idx_po (po_number, is_repeat, stage, amount),
    INDEX idx_fy (fy)
  )`,
  recon_po_items: `CREATE TABLE IF NOT EXISTS recon_po_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    po_number VARCHAR(20) NOT NULL,
    item_no INT NOT NULL DEFAULT 0,
    plant VARCHAR(10) NOT NULL DEFAULT '',
    supplier_name VARCHAR(150) NULL,
    document_date DATE NULL,
    ${fyColumn('document_date')},
    total_value DECIMAL(15,2) NOT NULL DEFAULT 0,
    undelivered_value DECIMAL(15,2) NOT NULL DEFAULT 0,
    gst_assumed TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_po_item (po_number, item_no),
    INDEX idx_po_filter (plant, fy, po_number)
  )`,
};

// A column only the current layout has; a table without it is from an earlier version
const CURRENT_COLUMN = { recon_invoices: 'fy', recon_po_items: 'total_value' };

const create = async () => {
  for (const [table, sql] of Object.entries(TABLES)) {
    const column = CURRENT_COLUMN[table];
    if (column && (await db.schema.hasTable(table)) && !(await db.schema.hasColumn(table, column))) {
      console.log(`Recreating outdated table ${table}`);
      await db.schema.dropTable(table);
    }
    await db.raw(sql);
  }

  await db('recon_plants')
    .insert([
      { plant: '2401', project: 'CBCMP' },
      { plant: '1079', project: 'CBCMP' },
      { plant: '2404', project: 'KDCMP' },
      { plant: '1078', project: 'KDCMP' },
    ])
    .onConflict('plant')
    .ignore();

  console.log('Reconciliation tables are ready');
};

let ready;

/** Runs once per server start; tries again on the next request if it failed */
export const ensureTables = () => {
  ready ??= create().catch((err) => {
    ready = undefined;
    throw err;
  });
  return ready;
};