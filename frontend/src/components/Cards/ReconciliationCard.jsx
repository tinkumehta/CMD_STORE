import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle2, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import { useRecon, money } from '../useRecon';

const ReconciliationCard = () => {
  const navigate = useNavigate();
  const { data, error } = useRecon();

  if (!data) {
    return (
      <div className="nm-glass p-5 h-full flex items-center justify-center text-sm text-blue-100">
        {error || 'Loading payment data...'}
      </div>
    );
  }

  const { poMaster, payment, reconciliation } = data;
  const tiles = [
    { view: 'all', label: 'Total POs', count: poMaster.totalPos, value: poMaster.value, icon: FileText, color: 'text-sky-300 border-sky-400' },
    { view: 'completed', label: 'Completed invoices', count: payment.completed.invoices, value: payment.completed.value, icon: CheckCircle2, color: 'text-emerald-300 border-emerald-400' },
    { view: 'pending', label: 'Pending invoices', count: payment.pending.invoices, value: payment.pending.value, icon: Clock, color: 'text-orange-300 border-orange-400' },
    { view: 'nopo', label: 'No PO found', count: reconciliation.withoutPo.invoices, value: reconciliation.withoutPo.value, icon: AlertTriangle, color: 'text-rose-300 border-rose-400' },
  ];

  return (
    <div className="nm-glass p-5 h-full flex flex-col">
      <h3 className="text-base font-bold text-white mb-3">Store &amp; Payment Dashboard</h3>

      <div className="grid grid-cols-2 gap-3 flex-1">
        {tiles.map(({ view, label, count, value, icon: Icon, color }) => (
          <button
            key={view}
            onClick={() => navigate(`/reconciliation?view=${view}`)}
            className={`rounded-2xl border ${color} bg-white/5 hover:bg-white/15 p-3 text-left transition`}
          >
            <Icon size={20} />
            <p className="text-2xl font-extrabold text-white mt-1">{count}</p>
            <p className="text-xs font-bold">{money(value)}</p>
            <p className="text-[11px] text-blue-100">{label}</p>
          </button>
        ))}
      </div>

      <button
        onClick={() => navigate('/reconciliation')}
        className="nm-btn mt-3 px-4 py-2 text-xs flex items-center justify-center gap-1"
      >
        View full report <ArrowRight size={14} />
      </button>
    </div>
  );
};

export default ReconciliationCard;