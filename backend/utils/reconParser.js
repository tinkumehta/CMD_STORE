import XLSX from 'xlsx';
import {
  normKey, getVal, safeString, cleanSupplier, parseNum, parseInt2, toDateISO,
} from './xlsxHelpers.js';

// Used only when a PO file has no "Grand Total" column
const DEFAULT_GST_RATE = 0.18;

const SHEET_STAGES = {
  complete: 'completed',
  'inbox pending': 'inbox_pending',
  'pending for approval': 'pending_approval',
};

export class UploadError extends Error {}

const stageOf = (sheetName, row) => {
  const bySheet = SHEET_STAGES[normKey(sheetName)];
  if (bySheet) return bySheet;
  const status = normKey(getVal(row, 'Document Status'));
  if (status === 'blocked' || status.startsWith('complete')) return 'completed';
  throw new UploadError(`Sheet "${sheetName}": unknown Document Status "${status}"`);
};

const poAndRef = (row) =>
  `${safeString(getVal(row, 'Purchasing Document'))}|${safeString(getVal(row, 'Reference'))}`;
const isRetention = (row) => normKey(getVal(row, 'DP Document Type')) === 'zpo_ret';

const parsePayments = (sheets) => {
  const invoices = [];
  const seen = new Map();

  for (const { name, rows } of sheets) {
    // A ZPO_RET row repeating an invoice (same PO and reference) is not counted against the PO
    const originals = new Set(rows.filter((r) => !isRetention(r)).map(poAndRef));

    for (const row of rows) {
      const po = safeString(getVal(row, 'Purchasing Document'));
      if (!po) continue;

      const amount = parseNum(getVal(row, 'Gross Invoice Amount'));
      const reference = safeString(getVal(row, 'Reference'));
      const base = [po, safeString(getVal(row, 'Supplier')), reference, amount.toFixed(2)].join('|');
      seen.set(base, (seen.get(base) || 0) + 1);

      invoices.push({
        stage: stageOf(name, row),
        invoice_key: base,
        occurrence: seen.get(base),
        plant: safeString(getVal(row, 'Bussiness Area', 'Business Area')) || '',
        po_number: po,
        supplier_name: safeString(getVal(row, 'Name')),
        reference,
        amount,
        is_repeat: isRetention(row) && originals.has(poAndRef(row)) ? 1 : 0,
        posting_date: toDateISO(getVal(row, 'Posting Date')),
      });
    }
  }
  return invoices;
};

const parsePoItems = (rows) =>
  rows
    .filter((row) => safeString(getVal(row, 'Purchasing Document')))
    .map((row) => {
      const hasTotal = safeString(getVal(row, 'Grand Total')) !== null;
      const gst = hasTotal ? parseNum(getVal(row, 'GST Rate')) : DEFAULT_GST_RATE;
      const net =
        (parseNum(getVal(row, 'Net Price')) * parseNum(getVal(row, 'Order Quantity'))) /
        (parseNum(getVal(row, 'Price Unit')) || 1);
      const round = (n) => Math.round(n * 100) / 100;

      return {
        po_number: safeString(getVal(row, 'Purchasing Document')),
        item_no: parseInt2(getVal(row, 'Item')) ?? 0,
        plant: safeString(getVal(row, 'Plant')) || '',
        supplier_name: cleanSupplier(getVal(row, 'Supplier/Supplying Plant')),
        document_date: toDateISO(getVal(row, 'Document Date')),
        total_value: hasTotal ? parseNum(getVal(row, 'Grand Total')) : round(net * (1 + gst)),
        undelivered_value: round(parseNum(getVal(row, 'Still to be delivered (value)')) * (1 + gst)),
        gst_assumed: hasTotal ? 0 : 1,
      };
    });

/** Detects from the column headers whether a file is a payment file or a PO file */
export const parseFile = (filePath, fileName) => {
  let workbook;
  try {
    // No cellDates: dates arrive as Excel serials, so the server time zone cannot shift them
    workbook = XLSX.readFile(filePath);
  } catch {
    throw new UploadError(`${fileName}: could not read the Excel file`);
  }

  const sheets = workbook.SheetNames.map((name) => {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: '' });
    return { name, rows, headers: Object.keys(rows[0] || {}).map(normKey) };
  });
  const having = (column) => sheets.filter((s) => s.headers.includes(column));

  const payment = having('gross invoice amount');
  if (payment.length) return { invoices: parsePayments(payment), poItems: [] };

  const po = having('order quantity');
  if (po.length) return { invoices: [], poItems: po.flatMap((s) => parsePoItems(s.rows)) };

  throw new UploadError(`${fileName}: not recognised as a payment file or a PO file`);
};