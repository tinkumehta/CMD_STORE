-- WARNING: removes earlier reconciliation data. Upload the Excel files again afterwards.
DROP TABLE IF EXISTS recon_invoices;
DROP TABLE IF EXISTS recon_po_items;
DROP TABLE IF EXISTS recon_uploads;
DROP TABLE IF EXISTS recon_plants;

CREATE TABLE recon_plants (
  plant VARCHAR(10) PRIMARY KEY,
  project VARCHAR(20) NOT NULL,
  INDEX idx_project (project)
);

INSERT INTO recon_plants (plant, project) VALUES
  ('2401', 'CBCMP'), ('1079', 'CBCMP'), ('2404', 'KDCMP'), ('1078', 'KDCMP');

CREATE TABLE recon_invoices (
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
  fy VARCHAR(7) AS (CONCAT(YEAR(posting_date) - (MONTH(posting_date) < 4), '-',
      RIGHT(YEAR(posting_date) - (MONTH(posting_date) < 4) + 1, 2))) STORED,
  UNIQUE KEY uq_invoice (invoice_key),
  INDEX idx_breakdown (plant, fy, stage, amount),
  INDEX idx_po (po_number, is_repeat, stage, amount),
  INDEX idx_fy (fy)
);

CREATE TABLE recon_po_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  po_number VARCHAR(20) NOT NULL,
  item_no INT NOT NULL DEFAULT 0,
  plant VARCHAR(10) NOT NULL DEFAULT '',
  supplier_name VARCHAR(150) NULL,
  document_date DATE NULL,
  fy VARCHAR(7) AS (CONCAT(YEAR(document_date) - (MONTH(document_date) < 4), '-',
      RIGHT(YEAR(document_date) - (MONTH(document_date) < 4) + 1, 2))) STORED,
  total_value DECIMAL(15,2) NOT NULL DEFAULT 0,
  undelivered_value DECIMAL(15,2) NOT NULL DEFAULT 0,
  gst_assumed TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_po_item (po_number, item_no),
  INDEX idx_po_filter (plant, fy, po_number)
);