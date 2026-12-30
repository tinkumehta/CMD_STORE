// src/App.jsx
import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WorkFlowDetail from './pages/Live_Po/WorkFlowDetail';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Event from './pages/Links/Events';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import AboutUs from './pages/Links/AboutUs';
import CmDepartment from './pages/Links/CmDepartment';
import ImportantLinks from './pages/Links/ImportantLinks';
import Circulars from './pages/Circulars';
import DopPage from './pages/DopPage';
import Manuals from './pages/Manuals';
import ProtectedRoute from './components/ProtectedRoute';
import UploadPage from './pages/UploadPage';
import ExternalLinks from './pages/Links/ExternalLinks';
import CoalMiningLinks from './pages/Links/CoalMiningLinks';
import ChartDetail from './pages/ChartDetail';
import LiveWorkStatus from './pages/Live_Po/LiveWorkStatus';
import UploadWorkStatus from './pages/Upload/UploadWorkStatus';
import ReconciliationDetail from './pages/Reconciliation/ReconciliationDetail';
import UploadReconciliation from './pages/Upload/UploadReconciliation';


const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <div className="nm-app min-h-screen flex">
        {sidebarOpen && <Sidebar />}

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="px-4 pt-4">
            <Topbar onMenuClick={() => setSidebarOpen((o) => !o)} />
          </div>

          <main className="flex-1 min-w-0">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/chart/:chartId" element={<ChartDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/about-us" element={<AboutUs />} />
              <Route path="/cmdepartment" element={<CmDepartment />} />
              <Route path="/important-links" element={<ImportantLinks />} />
              <Route path="/external-links" element={<ExternalLinks />} />
              <Route path="/circulars" element={<Circulars />} />
              <Route path="/doppage" element={<DopPage />} />
              <Route path="/live-work-status" element={<LiveWorkStatus />} />
              <Route path="/manuals" element={<Manuals />} />
              <Route path="/coal-mining-links" element={<CoalMiningLinks />} />
              <Route path="/events" element={<Event />} />
              <Route path="/work-flow/:step" element={<WorkFlowDetail />} />
              <Route path="/reconciliation" element={<ReconciliationDetail />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/upload-reconciliation" element={<UploadReconciliation />} />
                <Route path="/upload-work-status" element={<UploadWorkStatus />} />
              </Route>
            </Routes>
          </main>

          <footer className="mx-4 mb-4 rounded-2xl border border-[rgba(125,150,255,.3)] bg-[#050a33]/80 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>© {new Date().getFullYear()} NTPC C&amp;M SIKRI. All rights reserved.</span>
            <span className="text-[#7cc4ff] italic font-semibold tracking-wide">
              POWERING &nbsp;•&nbsp; PROGRESS &nbsp;•&nbsp; TOGETHER
            </span>
          </footer>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;