import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useRecon, money } from '../../components/useRecon';

const STATUS = {
  COMPLETED: ['Completed', 'bg-emerald-400/20 text-emerald-200'],
  PART_PENDING: ['Part pending', 'bg-orange-400/20 text-orange-200'],
  PENDING: ['Pending', 'bg-orange-400/20 text-orange-200'],
  PARTLY_INVOICED: ['Partly invoiced', 'bg-sky-400/20 text-sky-200'],
  EXCESS: ['Excess - verify', 'bg-rose-400/20 text-rose-200'],
  NO_INVOICE: ['No invoice', 'bg-slate-400/20 text-slate-200'],
};

const STAGE = {
  completed: 'Completed',
  inbox_pending: 'Inbox pending',
  pending_approval: 'Pending approval',
};

const VIEWS = [
  { id: 'all', label: 'All POs', test: () => true },
  { id: 'completed', label: 'With completed invoices', test: (p) => p.completed > 0 },
  { id: 'pending', label: 'With pending invoices', test: (p) => p.pending > 0 },
  { id: 'excess', label: 'Excess', test: (p) => p.status === 'EXCESS' },
  { id: 'nopo', label: 'Invoices without PO', test: () => false },
];

const Donut = ({ part, total, color, rest, center, caption }) => {
  const pct = total ? (part / total) * 100 : 0;
  return (
    <div
      className="w-52 h-52 rounded-full mx-auto flex items-center justify-center"
      style={{ background: `conic-gradient(${color} ${pct}%, ${rest} 0)` }}
    >
      <div className="w-36 h-36 rounded-full bg-[#0c1c4a] flex flex-col items-center justify-center text-white">
        <span className="text-5xl font-extrabold">{center}</span>
        <span className="text-base text-blue-100">{caption}</span>
      </div>
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-3 text-lg border-t border-white/10 py-3">
    <span className="text-blue-100">{label}</span>
    <span className="font-bold text-white text-right">{value}</span>
  </div>
);

const Stage = ({ title, children }) => (
  <div className="nm-glass p-5">
    <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
    {children}
  </div>
);

const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const pill = (active) => `px-4 py-2 rounded-full text-base font-bold ${active ? 'bg-blue-500 text-white' : 'nm-btn'}`;

const ReconciliationDetail = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const project = params.get('project') || 'ALL';
  const fy = params.get('fy') || 'ALL';
  const { data, error } = useRecon(project, fy);

  const update = (changes) => setParams({ view: params.get('view') || 'all', project, fy, ...changes });

  if (!data) return <p className="p-10 text-center text-blue-100">{error || 'Loading...'}</p>;

  const view = VIEWS.find((v) => v.id === params.get('view')) || VIEWS[0];
  const { poMaster: po, reconciliation: rec, payment: pay } = data;
  const s = search.toLowerCase();
  const sumOf = (key) => data.breakdown.reduce((t, b) => t + b[key], 0);
  const has = (...fields) => fields.some((f) => String(f || '').toLowerCase().includes(s));

  const isNoPo = view.id === 'nopo';
  const rows = isNoPo
    ? data.invoicesWithoutPo.filter((r) => has(r.poNumber, r.supplier, r.reference))
    : data.pos.filter((p) => view.test(p) && has(p.poNumber, p.supplier));
  const headers = isNoPo
    ? ['PO No', 'Supplier', 'Reference', 'Amount', 'Stage']
    : ['PO No', 'Supplier', 'PO Value', 'Completed', 'Pending', 'Balance', 'Status'];

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate('/')} className="nm-btn w-10 h-10 !rounded-full flex items-center justify-center" aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">Material PO &amp; Payment Reconciliation</h1>
          <p className="text-base text-blue-100">
            Invoices from {data.period.from || '—'} to {data.period.to || '—'} • “Completed” is the stage in the export, not bank confirmation
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {['ALL', 'CBCMP', 'KDCMP'].map((p) => (
          <button key={p} onClick={() => update({ project: p, fy: 'ALL' })} className={pill(p === project)}>
            {p === 'ALL' ? 'All projects' : p}
          </button>
        ))}
        <span className="w-px h-6 bg-white/30 mx-2" />
        {['ALL', ...data.filters.years].map((y) => (
          <button key={y} onClick={() => update({ fy: y })} className={pill(y === fy)}>
            {y === 'ALL' ? 'All years' : `FY ${y}`}
          </button>
        ))}
      </div>

      <div className="nm-glass p-4 mb-5 overflow-x-auto">
        <table className="w-full text-left text-base text-white whitespace-nowrap">
          <thead className="text-blue-100 text-sm">
            <tr>
              <th className="px-4 py-2">Plant</th>
              <th className="px-4 py-2">Financial year</th>
              <th className="px-4 py-2 text-right">Entries</th>
              <th className="px-4 py-2 text-right">Invoice amount</th>
              <th className="px-4 py-2 text-right">Pending entries</th>
              <th className="px-4 py-2 text-right">Pending amount</th>
            </tr>
          </thead>
          <tbody>
            {data.breakdown.map((b) => (
              <tr key={`${b.plant}-${b.fy}`} className="border-t border-white/10">
                <td className="px-4 py-2">{b.plant} {b.project}</td>
                <td className="px-4 py-2">{b.fy}</td>
                <td className="px-4 py-2 text-right">{b.entries}</td>
                <td className="px-4 py-2 text-right">{rupees(b.amount)}</td>
                <td className="px-4 py-2 text-right">{b.pendingEntries || '—'}</td>
                <td className="px-4 py-2 text-right">{b.pendingAmount ? rupees(b.pendingAmount) : '—'}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-white/30 font-bold">
              <td className="px-4 py-2" colSpan={2}>Total</td>
              <td className="px-4 py-2 text-right">{sumOf('entries')}</td>
              <td className="px-4 py-2 text-right">{rupees(sumOf('amount'))}</td>
              <td className="px-4 py-2 text-right">{sumOf('pendingEntries')}</td>
              <td className="px-4 py-2 text-right">{rupees(sumOf('pendingAmount'))}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <Stage title="Material PO Master">
          <Donut part={po.deliveredValue} total={po.value} color="#3d8fd1" rest="#56c1d6" center={po.totalPos} caption={money(po.value)} />
          <div className="mt-4">
            <Row label="Delivered" value={money(po.deliveredValue)} />
            <Row label="Pending delivery" value={money(po.pendingDeliveryValue)} />
            <Row label="Line items" value={po.lineItems} />
          </div>
        </Stage>

        <Stage title="Reconciliation Match">
          <Donut part={rec.matched.invoices} total={data.allInvoices.invoices} color="#58c472" rest="#ef5b55" center={data.allInvoices.invoices} caption="invoices" />
          <div className="mt-4">
            <Row label={`Matched to a PO (${rec.matched.invoices})`} value={money(rec.matched.value)} />
            <Row label={`Without PO (${rec.withoutPo.invoices})`} value={money(rec.withoutPo.value)} />
            <Row label="Repeat ZPO_RET rows left out" value={data.entries.repeats} />
          </div>
        </Stage>

        <Stage title="Payment Status (matched POs)">
          <Donut part={pay.completed.value} total={rec.matched.value} color="#58c472" rest="#f59b3a" center={pay.completed.invoices} caption="completed" />
          <div className="mt-4">
            <Row label="Completed value" value={money(pay.completed.value)} />
            <Row label={`Pending (${pay.pending.invoices})`} value={money(pay.pending.value)} />
            <Row label="POs invoiced above value" value={pay.excessPos} />
          </div>
        </Stage>
      </div>

      <div className="nm-glass p-4">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              onClick={() => update({ view: v.id })}
              className={`px-4 py-2 rounded-full text-base font-bold ${v.id === view.id ? 'bg-blue-500 text-white' : 'nm-btn'}`}
            >
              {v.label}
            </button>
          ))}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search PO or supplier..."
            className="nm-input px-4 py-2 text-base ml-auto w-full md:w-80"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="nm-table w-full text-left whitespace-nowrap [&_td]:!text-base [&_th]:!text-sm">
            <thead>
              <tr>{headers.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-white">
              {rows.length === 0 && (
                <tr><td colSpan={headers.length} className="text-center py-10 text-blue-100">No records found.</td></tr>
              )}
              {rows.map((r, i) => (
                <tr key={isNoPo ? i : r.poNumber}>
                  <td className="px-4 py-3 font-mono font-bold">{r.poNumber}</td>
                  <td className="px-4 py-3">{r.supplier}</td>
                  {isNoPo ? (
                    <>
                      <td className="px-4 py-3">{r.reference}</td>
                      <td className="px-4 py-3">{money(r.amount)}</td>
                      <td className="px-4 py-3">{STAGE[r.stage]}</td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3">{money(r.value)}</td>
                      <td className="px-4 py-3">{money(r.completed)}</td>
                      <td className="px-4 py-3">{money(r.pending)}</td>
                      <td className="px-4 py-3">{Math.abs(r.balance) <= 5 ? '—' : money(r.balance)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-sm font-bold ${STATUS[r.status][1]}`}>{STATUS[r.status][0]}</span>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReconciliationDetail;