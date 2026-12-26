// src/components/Topbar.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Bell, ChevronDown, LogOut, LogIn, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import topbar from '../../public/header.png';
import Latest from '../pages/Links/Latest';
import Music from './Music';

const Topbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const name = user?.name || user?.username || user?.email || 'Guest';
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <>
    

      {/* ---------- Welcome banner ---------- */}
      <section className="relative w-full overflow-hidden rounded-2xl border border-[rgba(93,125,232,0.4)] shadow-[0_0_30px_rgba(80,110,255,.3)] mb-4">
        <img src={topbar} alt="NML Shared Service Site" className="w-full h-40 md:h-44 object-cover" />
        <div className=" " />

        <div className="absolute inset-0 px-6 md:px-10 flex flex-col justify-center">
          <p className="italic  md:text-2xl text-white font-semibold" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Welcome to
          </p>
          <h2 className="text-xl md:text-3xl font-extrabold text-white leading-tight">
            NML <span className="text-[#38bdf8]">Shared Service Site C&M</span>
          </h2>
          <p className="mt-1 flex items-center gap-2 md:text-xl  font-bold text-blue-100">
            <Users size={18} className="text-cyan-300 " /> CBCMP & KDCMP
          </p>
        </div>

       

        {/* Optional: your NML logo */}
        <img src="./nml-logo.png" alt="NML" className="hidden lg:block absolute right-4 bottom-2 h-18 mr-9  object-contain mb-20 drop-shadow-md" />
     
        {/* Building Together + music button */}
        <div className="hidden md:flex items-center gap-3 absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none">
          
          <p className="italic font-semibold text-3xl text-white drop-shadow-lg leading-tight mr-5 mt-13 ">
            Building Together
          </p>
          <Music className="mt-13" />
        </div>
      </section>

      <Latest />
    </>
  );
};

export default Topbar;