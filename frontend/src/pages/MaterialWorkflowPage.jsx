// src/pages/MaterialWorkflowPage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import MaterialWorkflowDashboard from '../components/store/MaterialWorkflowDashboard';

const MaterialWorkflowPage = () => {
  const navigate = useNavigate();
  const [selectedYear, setSelectedYear] = useState(null);

  // Array of Financial Years
  const financialYears = ['FY 2023-2024', 'FY 2024-2025', 'FY 2025-2026', 'FY 2026-2027'];

  return (
    <div className="min-h-screen bg-linear-gradient(135deg, #041444 0%, #0C245C 40%, #1C3474 70%, #04143C 100%)">
      <div className="max-w-[1600px] mx-auto px-4 py-5">
        
        {/* Header with Back Button (Your exact CSS) */}
        <div className="mb-5 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition shadow-sm"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Material Workflow Analytics</h1>
            <p className="text-sm text-gray-100">Detailed breakdown of PO Origination, Delivery, and Payments</p>
          </div>
        </div>

        {/* YEAR SELECTION BUTTONS */}
        <div className="flex flex-wrap items-center gap-2 mb-6 bg-white/50 p-4 rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-sm font-bold text-gray-700 mr-2 flex items-center gap-1">
            <Calendar size={16} /> Select Financial Year:
          </span>
          {financialYears.map((fy) => (
            <button
              key={fy}
              onClick={() => setSelectedYear(fy)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all shadow-sm ${
                selectedYear === fy
                  ? 'bg-[#0f2e9e] text-white border-[#0f2e9e] shadow-md scale-105'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {fy}
            </button>
          ))}
        </div>

        {/* CONDITIONAL RENDERING */}
        {selectedYear ? (
          <MaterialWorkflowDashboard year={selectedYear} />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 flex flex-col items-center justify-center text-gray-500 min-h-[400px]">
            <Calendar size={48} className="text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-100">Please select a Financial Year</h3>
            <p className="text-sm">Choose a year from the buttons above to load the workflow data.</p>
          </div>
        )}
        
      </div>
    </div>
  );
};

export default MaterialWorkflowPage;