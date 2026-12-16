// src/components/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Info, Folder, Link as LinkIcon, FileText, TrendingUp,
  ExternalLink, Mountain, BookOpen, CalendarDays, Activity,
  ChevronRight, Upload, Database,
} from 'lucide-react';

const MENU = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, chevron: false },
  { name: 'About Us', path: '/about-us', icon: Info, chevron: true },
  { name: 'C&M Directory', path: '/cmdepartment', icon: Folder, chevron: true },
  { name: 'Important Links', path: '/important-links', icon: LinkIcon, chevron: true },
  { name: 'Circulars & Guidelines', path: '/circulars', icon: FileText, chevron: false },
  { name: 'DOP', path: '/doppage', icon: TrendingUp, chevron: false },
  { name: 'External Links', path: '/external-links', icon: ExternalLink, chevron: true },
  { name: 'Coal Mining Links', path: '/coal-mining-links', icon: Mountain, chevron: false },
  { name: 'Manuals & Standards', path: '/manuals', icon: BookOpen, chevron: false },
  { name: 'Events', path: '/events', icon: CalendarDays, chevron: false },
  { name: 'Live Work Status', path: '/live-work-status', icon: Activity, chevron: false },
];

const ADMIN_MENU = [
  { name: 'Admin Upload', path: '/upload', icon: Upload },
  { name: 'Upload Work Status', path: '/upload-work-status', icon: Upload },
  { name: 'Upload Material Data', path: '/upload-material-data', icon: Database },
];

const linkClass = ({ isActive }) =>
  `group flex items-center gap-3 px-3 py-2.5 rounded-2xl text-[13px] font-semibold transition-colors ${
    isActive ? 'nm-nav-active' : 'text-blue-50 hover:bg-white/10'
  }`;

const Item = ({ item }) => (
  <NavLink to={item.path} end={item.path === '/'} className={linkClass}>
    <span className="nm-nav-icon w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg">
      <item.icon size={17} className="text-white" />
    </span>
    <span className="flex-1 truncate">{item.name}</span>
    {item.chevron && <ChevronRight size={15} className="opacity-70 shrink-0" />}
  </NavLink>
);

const Sidebar = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || true; // keep your existing rule

  return (
    <aside className="nm-sidebar w-64 shrink-0 hidden md:flex flex-col sticky top-0 h-screen overflow-hidden text-white">
      {/* Logo */}
      <div className="flex justify-center pt-5 pb-4 shrink-0">
        <div className="bg-white rounded-2xl px-3 py-2 shadow-[0_0_30px_rgba(96,165,250,0.5)] border-2 border-white/40">
          <img src="./NTPC2.png" alt="NTPC logo" className="w-24 h-auto object-contain" />
        </div>
      </div>

      {/* Menu */}
      <nav className="nm-scroll flex-1 overflow-y-auto px-3 pb-3 space-y-1.5">
        {MENU.map((item) => <Item key={item.name} item={item} />)}

        {isAdmin && (
          <>
            <div className="my-3 mx-2 border-t border-blue-400/30" />
            {ADMIN_MENU.map((item) => <Item key={item.name} item={item} />)}
          </>
        )}
      </nav>

      {/* Power plant image */}
      <div className="relative h-32 shrink-0 pointer-events-none">
        <img
          src="/sidebar.jpg"
          alt=""
          className="absolute bottom-0 left-0 w-full h-full object-cover opacity-80"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 45%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 45%)',
          }}
        />
      </div>
    </aside>
  );
};

export default Sidebar;