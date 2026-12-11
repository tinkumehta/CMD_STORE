// src/models/MaterialPo.model.js
import db from '../db.js';

// Helper to get start and end dates from "FY 2023-2024"
const getFYDateRange = (year) => {
  if (!year) return null;
  const parts = year.replace('FY ', '').split('-');
  if (parts.length !== 2) return null;
  const startYear = parseInt(parts[0], 10);
  const endYear = parseInt(parts[1], 10);
  if (isNaN(startYear) || isNaN(endYear)) return null;
  return [`${startYear}-04-01`, `${endYear}-03-31`];
};

const MaterialPo = {
  insertMany: async (records) => {
    if (!Array.isArray(records) || records.length === 0) return 0;
    const chunkSize = 100;
    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      await db('material_pos').insert(chunk).onConflict(['po_number', 'item_no']).merge();
    }
    return records.length;
  },

  findAll: async ({ search = '', page = 1, limit = 50 } = {}) => {
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (currentPage - 1) * pageLimit;

    let query = db('material_pos').select('*');

    if (search && String(search).trim()) {
      const s = `%${String(search).trim()}%`;
      query = query.where(function () {
        this.where('po_number', 'like', s)
          .orWhere('supplier_name', 'like', s)
          .orWhere('material_code', 'like', s)
          .orWhere('short_text', 'like', s);
      });
    }

    const totalResult = await query.clone().clearSelect().count({ total: 'id' });
    const total = Number(totalResult[0].total) || 0;

    const data = await query.orderBy('po_date', 'desc').offset(offset).limit(pageLimit);
    return { data, total, page: currentPage, limit: pageLimit, totalPages: Math.ceil(total / pageLimit) };
  },

  // UPDATED: Accepts year parameter
  getStats: async (year) => {
    let query = db('material_pos');
    const dateRange = getFYDateRange(year);
    
    if (dateRange) {
      query = query.whereBetween('po_date', dateRange);
    }

    const [row] = await query
      .count('id as items')
      .sum('net_order_value as total_value')
      .countDistinct('po_number as pos');

    return {
      items: Number(row.items) || 0,
      total_value: Number(row.total_value) || 0,
      distinct_pos: Number(row.pos) || 0,
    };
  },

  // UPDATED: Accepts year parameter
  getDeliveryStats: async (year) => {
    let query = db('material_pos')
      .select('po_number')
      .sum('net_order_value as total_value')
      .sum('pending_delivery_value as pending_value')
      .groupBy('po_number');

    const dateRange = getFYDateRange(year);
    if (dateRange) {
      query = query.whereBetween('po_date', dateRange);
    }

    const pos = await query;

    const fully_received = { count: 0, value: 0 };
    const partially_received = { count: 0, value: 0 };
    const not_received = { count: 0, value: 0 };
    let total_received_value = 0;
    let total_pending_value = 0;

    pos.forEach((po) => {
      const total = Number(po.total_value) || 0;
      const pending = Number(po.pending_value) || 0;
      const delivered = Math.max(0, total - pending);

      total_received_value += delivered;
      total_pending_value += pending;

      if (pending <= 1) {
        fully_received.count++;
        fully_received.value += total;
      } else if (delivered <= 1) {
        not_received.count++;
        not_received.value += total;
      } else {
        partially_received.count++;
        partially_received.value += total;
      }
    });

    return { fully_received, partially_received, not_received, total_received_value, total_pending_value };
  },
};

export default MaterialPo;