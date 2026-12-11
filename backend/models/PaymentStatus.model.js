// src/models/PaymentStatus.model.js
import db from '../db.js';

const getFYDateRange = (year) => {
  if (!year) return null;
  const parts = year.replace('FY ', '').split('-');
  if (parts.length !== 2) return null;
  const startYear = parseInt(parts[0], 10);
  const endYear = parseInt(parts[1], 10);
  if (isNaN(startYear) || isNaN(endYear)) return null;
  return [`${startYear}-04-01`, `${endYear}-03-31`];
};

const PaymentStatus = {
  insertMany: async (records) => {
    if (!records.length) return 0;
    const chunkSize = 100;
    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      await db('payment_statuses').insert(chunk).onConflict(['document_number']).merge();
    }
    return records.length;
  },

  findAll: async ({ search, page = 1, limit = 50 }) => {
    let query = db('payment_statuses').select('*');
    if (search) {
      const s = `%${search}%`;
      query = query.where(function () {
        this.where('document_number', 'like', s)
          .orWhere('po_number', 'like', s)
          .orWhere('vendor_name', 'like', s)
          .orWhere('invoice_reference', 'like', s);
      });
    }
    const totalResult = await query.clone().clearSelect().count('document_number as total');
    const total = parseInt(totalResult[0].total, 10);
    const data = await query.orderBy('posting_date', 'desc').offset((page - 1) * limit).limit(limit);
    return { data, total };
  },

  // UPDATED: Accepts year parameter
  getStats: async (year) => {
    let query = db('payment_statuses');
    const dateRange = getFYDateRange(year);
    if (dateRange) {
      query = query.whereBetween('posting_date', dateRange);
    }
    const [row] = await query
      .count('document_number as documents')
      .sum('gross_invoice_amount as total_invoiced');
    return {
      documents: Number(row.documents) || 0,
      total_invoiced: Number(row.total_invoiced) || 0,
    };
  },

  // UPDATED: Accepts year parameter
  getPaymentBreakdown: async (year) => {
    let query = db('payment_statuses')
      .select('document_status')
      .count('document_number as count')
      .sum('gross_invoice_amount as value')
      .groupBy('document_status');

    const dateRange = getFYDateRange(year);
    if (dateRange) {
      query = query.whereBetween('posting_date', dateRange);
    }

    const stats = await query;
    let blocked = { count: 0, value: 0 };
    let paid = { count: 0, value: 0 };

    stats.forEach(s => {
      const status = String(s.document_status || '').toLowerCase();
      const count = Number(s.count) || 0;
      const value = Number(s.value) || 0;

      if (status.includes('block') || status.includes('process')) {
        blocked.count += count;
        blocked.value += value;
      } else {
        paid.count += count;
        paid.value += value;
      }
    });

    return { blocked, paid };
  }
};

export default PaymentStatus;