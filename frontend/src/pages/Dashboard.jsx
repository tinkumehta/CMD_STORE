// src/pages/Dashboard.jsx
import { useEffect, useState, useMemo } from 'react';
import { Link , useNavigate} from 'react-router-dom';
import { ShoppingCart, IndianRupee, Clock, Briefcase, Activity } from 'lucide-react';
import { poApi, workApi } from '../api/poApi';
import ChartCard from '../components/PieChart/Analysis_Cards/ChartCard';
import { CHART_CONFIGS, getPlantGroup } from '../config/charts';
import KpiCard from '../components/Cards/KpiCard';
import WorkFlowStatus from '../components/WorkFlowStatus.jsx';
import EditPOModal from '../components/PieChart/Analysis_Cards/EditPOModal';
import { useAuth } from '../context/AuthContext';
import ReconciliationCard from '../components/Cards/ReconciliationCard.jsx';

// Converts large numbers into Crores and Lakhs
const formatCurrency = (n) => {
  const num = Number(n) || 0;
  if (num === 0) return '₹ 0';
  if (num >= 10000000) {
    const cr = Math.floor(num / 10000000);
    const lk = Math.floor((num % 10000000) / 100000);
    return `₹ ${cr} Cr ${lk > 0 ? `${lk} Lakh` : ''}`.trim();
  }
  if (num >= 100000) {
    const lk = Math.floor(num / 100000);
    const th = Math.floor((num % 100000) / 1000);
    return `₹ ${lk} Lakh ${th > 0 ? `${th} Thousand` : ''}`.trim();
  }
  return '₹ ' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};

const Dashboard = () => {
  const [allPos, setAllPos] = useState([]);
  const [search] = useState('');
  const [editingPO, setEditingPO] = useState(null);
const { user, logout } = useAuth();
  const [workCases, setWorkCases] = useState([]);
  const [workLoading, setWorkLoading] = useState(true);
  const [workSearch, setWorkSearch] = useState('');
  const [workPage, setWorkPage] = useState(1);
  const workLimit = 10;
  const navigate = useNavigate();

  // ---------- Main PO data ----------
  const fetchData = async () => {
    try {
      const poRes = await poApi.getAll({ limit: 5000 });
      setAllPos(poRes.data.data || []);
    } catch (err) {
      console.error('Error fetching PO data', err);
    }
  };

  // ---------- Work status data ----------
  const fetchWorkCases = async () => {
    setWorkLoading(true);
    try {
      const res = await workApi.getAll({ search: workSearch });
      setWorkCases(res.data || []);
      setWorkPage(1);
    } catch (err) {
      console.error('Error fetching Work Status', err);
    } finally {
      setWorkLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const delay = setTimeout(() => fetchWorkCases(), 400);
    return () => clearTimeout(delay);
  }, [workSearch]);

  // ---------- Filtering & KPIs ----------
  const searchFilteredData = useMemo(() => {
    const s = search.toLowerCase();
    return allPos.filter(
      (po) =>
        !search ||
        String(po.po_no || '').toLowerCase().includes(s) ||
        String(po.agency || '').toLowerCase().includes(s) ||
        String(po.name_of_work || '').toLowerCase().includes(s)
    );
  }, [allPos, search]);

  const kpis = useMemo(() => {
    const validPOs = searchFilteredData.filter((po) => getPlantGroup(po.ord_plant) !== 'Unknown');
    const total = validPOs.length;
    const totalValue = validPOs.reduce((sum, po) => sum + (Number(po.value_inr) || 0), 0);
    const fastPOs = validPOs.filter((po) => {
      const d = Number(po.pr_po_days) || 0;
      return d > 0 && d < 30;
    });
    const avgDays = fastPOs.length
      ? fastPOs.reduce((sum, po) => sum + (Number(po.pr_po_days) || 0), 0) / fastPOs.length
      : 0;
    return {
      total,
      totalValue,
      avgDays: Math.round(avgDays * 10) / 10,
      fastCount: fastPOs.length,
      fastPercent: total > 0 ? Math.round((fastPOs.length / total) * 100) : 0,
    };
  }, [searchFilteredData]);

  // ---------- CSV download (Quick Actions) ----------
  const downloadCsv = () => {
    const cols = ['po_no', 'agency', 'name_of_work', 'ord_plant', 'value_inr', 'pr_po_days'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...searchFilteredData.map((po) => cols.map((c) => esc(po[c])).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'purchase-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------- Pagination ----------
  const totalWork = workCases.length;
  const totalWorkPages = Math.ceil(totalWork / workLimit) || 1;
  const paginatedWorkData = workCases.slice((workPage - 1) * workLimit, workPage * workLimit);

  const plantGroupConfig = CHART_CONFIGS.find((c) => c.id === 'plant-group');

  return (
    <div className="max-w-[1600px] mx-auto px-4 pb-4">
      {/* ======== LOGIN ==== */}
              <div className="mb-5 flex justify-end mt-3">
          {user ? (
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="group inline-flex items-center gap-2 bg-gradient-to-
               from-red-600 to-rose-600 hover:from-rose-
                hover:to-red-600 text-white px-5 py-2.5
                rounded-xl shadow-md hover:shadow-lg
                 transition-all duration-300"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="text-sm font-bold text-white">Logout</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-indigo-600 hover:to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span className="text-sm font-bold">Login</span>
            </Link>
          )}
        </div>
      {/* ===== KPI ROW ===== */}
     <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 mt-5">
        <KpiCard
          icon={<ShoppingCart size={30} />}
          title="Total Purchase Order"
          value={kpis.total.toLocaleString()}
          subtitle="Since Inception 2023"
          tone="blue"
        />
        <KpiCard
          icon={<IndianRupee size={30} />}
          title="Total PO Value"
          value={formatCurrency(kpis.totalValue)}
          subtitle="Since Inception 2023"
          tone="purple"
        />
        <KpiCard
          icon={<Clock size={30} />}
          title="Lead Time (Fast POs)"
          value={`${kpis.avgDays.toFixed(1)} Days`}
          change={`${kpis.fastPercent}%`}
          subtitle={`of ${kpis.fastCount} POs < 30 days`}
          tone="green"
        />
      
      </div>

           {/* ===== 3 CARDS IN ONE ROW ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 mb-5 items-stretch">
        <div className="h-full">
          {plantGroupConfig && <ChartCard config={plantGroupConfig} pos={searchFilteredData} />}
        </div>

        <div className="h-full">
          
            <WorkFlowStatus workCases={workCases} />
        </div>
          <div className="h-full">
          <ReconciliationCard />
        </div>
       
      </div>

     

      {/* ===== LIVE WORK STATUS ===== */}
      <div className=" overflow-hidden flex flex-col mb-5">
        <div className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Activity size={20} className="text-sky-300" />
            Live Work Status (CBCMP &amp; KDCMP)
          </h2>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <input
                type="text"
                placeholder="Search Executive, Package, Agency..."
                value={workSearch}
                onChange={(e) => setWorkSearch(e.target.value)}
                className="nm-input pl-9 pr-3 py-2 text-xs w-full"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm">🔍</span>
            </div>
            <Link to="/live-work-status" className="nm-btn px-4 py-2 text-xs whitespace-nowrap">
              View All →
            </Link>
          </div>
        </div>

        <div className="nm-scroll overflow-x-auto">
          <table className="nm-table w-full text-left text-xs whitespace-nowrap">
            <thead>
              <tr>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Executive</th>
                <th className="px-4 py-3 font-semibold">Project</th>
                <th className="px-4 py-3 font-semibold min-w-[250px]">Package Details</th>
                <th className="px-4 py-3 font-semibold text-right">Cost Estimate</th>
                <th className="px-4 py-3 font-semibold">Mode / Type</th>
                <th className="px-4 py-3 font-semibold">PR Info</th>
                <th className="px-4 py-3 font-semibold min-w-[300px]">Status / Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {workLoading ? (
                <tr><td colSpan="8" className="text-center py-12 text-blue-200">Loading data...</td></tr>
              ) : paginatedWorkData.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-12 text-blue-200">No records found.</td></tr>
              ) : (
                paginatedWorkData.map((row) => (
                  <tr key={row.id} className="transition-colors">
                    <td className="px-4 py-3">
                      <span className={`nm-pill ${row.case_type === 'Contract' ? 'nm-pill-contract' : 'nm-pill-purchase'}`}>
                        {row.case_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold">{row.dealing_executive || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="nm-pill nm-pill-project">{row.project || '—'}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-normal text-[11px] leading-relaxed max-w-[350px]">{row.package || '—'}</td>
                    <td className="px-4 py-3 text-right font-bold">{formatCurrency(row.cost_estimate)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-semibold">{row.mode_of_tendering || '—'}</span>
                        <span className="nm-sub text-[10px] mt-0.5">{row.tendering_type || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-bold">{row.pr_no || '—'}</span>
                        <span className="nm-sub text-[10px] mt-0.5">{row.pr_date || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-normal text-[11px] leading-relaxed max-w-[350px]">
                      {row.status && <span className="nm-pill nm-pill-status mb-1">{row.status}</span>}
                      <p className="line-clamp-4" title={row.remarks}>{row.remarks || '—'}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 flex flex-wrap justify-between items-center gap-3">
          <span className="text-xs text-blue-100">
            Showing {totalWork === 0 ? 0 : (workPage - 1) * workLimit + 1} to {Math.min(workPage * workLimit, totalWork)} of {totalWork} records
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={workPage === 1}
              onClick={() => setWorkPage((p) => p - 1)}
              className="nm-btn w-8 h-8 !rounded-full disabled:opacity-40"
            >
              ‹
            </button>
            {Array.from({ length: Math.min(5, totalWorkPages) }, (_, i) => {
              let start = Math.max(1, workPage - 2);
              if (start + 4 > totalWorkPages) start = Math.max(1, totalWorkPages - 4);
              const p = start + i;
              if (p > totalWorkPages) return null;
              return (
                <button
                  key={p}
                  onClick={() => setWorkPage(p)}
                  className={`w-8 h-8 rounded-full text-xs font-bold transition-all ${
                    p === workPage
                      ? 'bg-blue-500 text-white shadow-[0_0_14px_rgba(59,130,246,.9)]'
                      : 'nm-btn'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              disabled={workPage >= totalWorkPages}
              onClick={() => setWorkPage((p) => p + 1)}
              className="nm-btn w-8 h-8 !rounded-full disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {editingPO && <EditPOModal po={editingPO} onClose={() => setEditingPO(null)} onSave={() => {}} />}
    </div>
  );
};

export default Dashboard;