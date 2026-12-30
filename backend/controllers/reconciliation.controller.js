import fs from 'fs';
import Reconciliation from '../models/Reconciliation.model.js';
import { parseFile, UploadError } from '../utils/reconParser.js';
import { buildSummary } from '../utils/reconSummary.js';

/** Identical rows in one file stay separate; the same row in two files is stored once */
const mergeInvoices = (lists) => {
  const byKey = new Map();
  for (const { occurrence, ...invoice } of lists.flat()) {
    const key = `${invoice.invoice_key}|${occurrence}`;
    const old = byKey.get(key);
    byKey.set(key, {
      ...invoice,
      invoice_key: key,
      stage: old?.stage === 'completed' ? 'completed' : invoice.stage,
      is_repeat: Math.max(old?.is_repeat || 0, invoice.is_repeat),
    });
  }
  return [...byKey.values()];
};

/** Same PO line in two files: the one with real GST wins */
const mergePoItems = (lists) => {
  const byKey = new Map();
  for (const item of lists.flat()) {
    const key = `${item.po_number}|${item.item_no}`;
    const old = byKey.get(key);
    if (!old || item.gst_assumed <= old.gst_assumed) byKey.set(key, item);
  }
  return [...byKey.values()];
};

export const uploadReconciliation = async (req, res) => {
  const files = req.files || [];

  try {
    if (!files.length) {
      return res.status(400).json({ error: 'Select at least one Excel file' });
    }

    // Every file is read first, so one bad file stops the upload before anything is saved
    const parsed = files.map((f) => parseFile(f.path, f.originalname));
    const invoices = mergeInvoices(parsed.map((p) => p.invoices));
    const poItems = mergePoItems(parsed.map((p) => p.poItems));
    await Reconciliation.save(invoices, poItems);

    return res.status(201).json({
      message: `Saved ${invoices.length} invoices and ${poItems.length} PO items from ${files.length} file(s).`,
    });
  } catch (err) {
    console.error('RECONCILIATION UPLOAD ERROR:', err);
    const status = err instanceof UploadError ? 400 : 500;
    return res.status(status).json({ error: status === 400 ? err.message : 'Upload failed' });
  } finally {
    for (const file of files) fs.rm(file.path, { force: true }, () => {});
  }
};

export const getSummary = async (req, res) => {
  try {
    if (await Reconciliation.isEmpty()) {
      return res.status(404).json({ error: 'No file uploaded yet' });
    }

    const filters = {
      project: String(req.query.project || 'ALL'),
      fy: String(req.query.fy || 'ALL'),
    };
    const [years, breakdown, totals, poRows, withoutPo] = await Promise.all([
      Reconciliation.getYears(filters.project),
      Reconciliation.getBreakdown(filters),
      Reconciliation.getInvoiceTotals(filters),
      Reconciliation.getPos(filters),
      Reconciliation.getWithoutPo(filters),
    ]);

    return res.json(buildSummary({ filters, years, breakdown, totals, poRows, withoutPo }));
  } catch (err) {
    console.error('RECONCILIATION SUMMARY ERROR:', err);
    return res.status(500).json({ error: 'Could not load summary' });
  }
};

export const clearData = async (req, res) => {
  try {
    await Reconciliation.clear();
    return res.json({ message: 'Reconciliation data cleared.' });
  } catch (err) {
    console.error('RECONCILIATION CLEAR ERROR:', err);
    return res.status(500).json({ error: 'Could not clear data' });
  }
};