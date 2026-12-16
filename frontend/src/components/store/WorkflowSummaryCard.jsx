// src/components/store/WorkflowSummaryCard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, ArrowRight, Package, FileText } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const cr = (n) => '₹' + (Number(n) / 10000000).toFixed(2) + ' Cr';

// left: icon + label + count      right: label + amount
const Row = ({ icon: Icon, iconBg, leftLabel, leftValue, rightLabel, rightValue, rightTone = 'text-white' }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-3 min-w-0">
      <span className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border border-white/30 ${iconBg}`}>
        <Icon size={20} className="text-white" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] text-blue-100 leading-tight truncate">{leftLabel}</p>
        <p className="text-xl font-extrabold text-white leading-tight">{leftValue}</p>
      </div>
    </div>

    <div className="text-right shrink-0">
      <p className="text-[13px] text-blue-100 leading-tight">{rightLabel}</p>
      <p className={`text-xl font-extrabold leading-tight ${rightTone}`}>{rightValue}</p>
    </div>
  </div>
);

export default function WorkflowSummaryCard({ onViewDetails }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const [mat, pay] = await Promise.all([
          fetch(`${API}/api/material-pos/workflow-stats`).then((r) => r.json()),
          fetch(`${API}/api/payment-statuses/workflow-stats`).then((r) => r.json()),
        ]);
        setData({ mat, pay });
      } catch (err) {
        console.error(err);
        setError(true);
      }
    };
    fetchSummary();
  }, []);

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
            leftValue={data.mat.distinct_pos || 0}
            rightLabel="Value"
            rightValue={cr(data.mat.total_value)}
          />

          <div className="border-t border-white/15" />

          <Row
            icon={FileText}
            iconBg="bg-teal-500/70"
            leftLabel="Invoices Generated"
            leftValue={data.pay.documents || 0}
            rightLabel="Pending Pay"
            rightValue={cr(data.pay.blocked?.value || 0)}
            rightTone="text-rose-300"
          />
        </div>
      )}

      <button
        onClick={() => (onViewDetails ? onViewDetails() : navigate('/material-workflow'))}
        className="nm-btn mt-4 py-2.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        View Details <ArrowRight size={16} />
      </button>
    </div>
  );
}