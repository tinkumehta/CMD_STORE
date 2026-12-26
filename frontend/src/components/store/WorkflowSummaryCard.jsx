// src/components/store/WorkflowSummaryCard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, ArrowRight, Package, FileText } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ---------- helpers ----------
// Safe number: strings like "4010000.50", null, undefined -> always a real number
const toNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// Smart money format: Cr -> Lakh -> plain rupees (so small amounts never show as "₹0.00 Cr")
const money = (n) => {
  const v = toNum(n);
  if (v >= 1e7) return '₹' + (v / 1e7).toFixed(2) + ' Cr';
  if (v >= 1e5) return '₹' + (v / 1e5).toFixed(2) + ' Lakh';
  return '₹' + v.toLocaleString('en-IN', { maximumFractionDigits: 0 });
};
const count = (n) => toNum(n).toLocaleString('en-IN');

// Total material PO value: use total_value, else fall back to the other fields
// the detailed dashboard already uses (received + pending, or the 3 delivery buckets)
const poValue = (m) =>
  toNum(m?.total_value) ||
  toNum(m?.total_received_value) + toNum(m?.total_pending_value) ||
  toNum(m?.fully_received?.value) + toNum(m?.partially_received?.value) + toNum(m?.not_received?.value);

// Pending payment: blocked / in-process value, else invoiced minus paid
const pendingPay = (p) =>
  toNum(p?.blocked?.value) || Math.max(toNum(p?.total_invoiced) - toNum(p?.paid?.value), 0);

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res.json();
};

// left: icon + label + count      right: label + amount
const Row = ({ icon: Icon, iconBg, leftLabel, leftValue, rightLabel, rightValue, rightTone = 'text-white' }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-3 min-w-0">
      <span className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border border-white/30 ${iconBg}`}>
        <Icon size={20} className="text-white" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] text-blue-100 leading-tight truncate">{leftLabel}</p>
        <p className="text-xl font-extrabold text-white leading-tight tabular-nums">{leftValue}</p>
      </div>
    </div>

    <div className="text-right shrink-0">
      <p className="text-[13px] text-blue-100 leading-tight">{rightLabel}</p>
      <p className={`text-xl font-extrabold leading-tight whitespace-nowrap tabular-nums ${rightTone}`}>{rightValue}</p>
    </div>
  </div>
);

// Optional `year` prop: pass the same year the detail page uses to get identical numbers.
export default function WorkflowSummaryCard({ onViewDetails, year }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchSummary = async () => {
      const query = year ? `?year=${encodeURIComponent(year)}` : '';

      // allSettled: if one API fails, the other half of the card still shows
      const [matRes, payRes] = await Promise.allSettled([
        getJson(`${API}/api/material-pos/workflow-stats${query}`),
        getJson(`${API}/api/payment-statuses/workflow-stats${query}`),
      ]);
      if (cancelled) return;

      const mat = matRes.status === 'fulfilled' ? matRes.value : null;
      const pay = payRes.status === 'fulfilled' ? payRes.value : null;

      if (matRes.status === 'rejected') console.error('Material stats failed:', matRes.reason);
      if (payRes.status === 'rejected') console.error('Payment stats failed:', payRes.reason);
      if (import.meta.env.DEV) console.log('[Store summary] raw API data:', { mat, pay });

      if (!mat && !pay) setError(true);
      else setData({ mat, pay });
    };

    fetchSummary();
    return () => { cancelled = true; };
  }, [year]);

  const goDetails = () => (onViewDetails ? onViewDetails() : navigate('/material-workflow'));

  return (
    <div className="nm-glass p-5 h-full flex flex-col">
      <h2 className="flex items-center gap-3 text-white font-semibold text-lg">
        <Package size={22} className="text-emerald-300" />
        Store Department Dashboard
      </h2>

      {!data ? (
        <div className="flex-1 flex items-center justify-center text-blue-200 text-sm py-10">
          {error ? 'Could not load store data.' : 'Loading store data...'}
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center gap-5 mt-4">
          <Row
            icon={Truck}
            iconBg="bg-blue-500/70"
            leftLabel="Total Material POs"
            leftValue={data.mat ? count(data.mat.distinct_pos) : '—'}
            rightLabel="Value"
            rightValue={data.mat ? money(poValue(data.mat)) : '—'}
          />

          <div className="border-t border-white/15" />

          <Row
            icon={FileText}
            iconBg="bg-teal-500/70"
            leftLabel="Invoices Generated"
            leftValue={data.pay ? count(data.pay.documents) : '—'}
            rightLabel="Pending Pay"
            rightValue={data.pay ? money(pendingPay(data.pay)) : '—'}
            rightTone="text-rose-300"
          />
        </div>
      )}

      <button
        onClick={goDetails}
        className="nm-btn mt-4 py-2.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        View Details <ArrowRight size={16} />
      </button>
    </div>
  );
}