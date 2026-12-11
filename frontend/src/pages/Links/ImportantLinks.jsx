
import { useState } from 'react';

const LINKS_DATA = [
  {
    id: 1,
    title: 'NTPC HOME PAGE',
    description: 'Official NTPC corporate website and information portal.',
    url: 'https://www.ntpc.co.in',
    logo: '/ntpc_logo.jpg',
    gradient: 'from-red-500 to-rose-600',
    bg: 'bg-red-50',
    text: 'text-red-700',
  },
  {
    id: 2,
    title: 'NML HOME PAGE',
    description: 'NTPC Mining Limited official website and updates.',
    url: 'https://www.nml.co.in',
    logo: 'https://www.indiawhispers.com/wp-content/uploads/2023/08/NTPC-Mining-e1693230971108.jpg',
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
  },
  {
    id: 3,
    title: 'NML SSC-C&M',
    description: 'Shared Services Centre – Contracts and Materials portal.',
    url: 'https://sangam.V2/portal/department/58',
    logo: '/ssc-logo.png',
    gradient: 'from-orange-500 to-amber-600',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
  },
  {
    id: 4,
    title: 'VDC',
    description: 'Vendor Development Cell portal.',
    url: 'https://vdc.ntpc.co.in',
    logo: '/vdc-logo.png',
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
  },
  {
    id: 5,
    title: 'USSC',
    description: 'Unified Shared Services Centre portal.',
    url: 'http://10.4.8.75/English/Default.aspx',
    logo: '/USCC.png',
    gradient: 'from-red-500 to-rose-600',
    bg: 'bg-red-50',
    text: 'text-red-700',
  },
  {
    id: 6,
    title: 'E-String',
    description: 'Access the NTPC E-String application.',
    url: 'https://mcode.ntpc.co.in:8082/',
    logo: '/eString.png',
    gradient: 'from-purple-500 to-violet-600',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
  },
  {
    id: 7,
    title: 'QR Cell',
    description: 'QR Cell portal and related resources.',
    url: 'http://10.0.20.98/qrdata',
    logo: '/qr-logo.png',
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
  },
  {
    id: 8,
    title: 'Corporate C&M',
    description: 'Corporate Contracts and Materials information portal.',
    url: 'http://10.0.8.168/cs/csind.php',
    logo: '/corporate-cm-logo.png',
    gradient: 'from-pink-500 to-rose-600',
    bg: 'bg-pink-50',
    text: 'text-pink-700',
  },
  {
    id: 9,
    title: 'GEM Tender',
    description: 'Government e-Marketplace tender and procurement portal.',
    url: 'http://gem.gov.in',
    logo: '/gem.png',
    gradient: 'from-blue-500 to-cyan-600',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
  },
  {
    id: 10,
    title: 'GePNIC Portal',
    description: 'Electronic procurement and tender management portal.',
    url: 'http://eprocurentpc.nic.in/nicgep/app',
    logo: '/gepnic.png',
    gradient: 'from-rose-500 to-red-600',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
  },
  {
    id: 11,
    title: 'SCC C&M Circular',
    description: 'Access important SCC C&M circulars and updates.',
    url: 'https://10.0.8.168/cs/csind.php',
    logo: '/scc-cm.png',
    gradient: 'from-green-500 to-emerald-600',
    bg: 'bg-green-50',
    text: 'text-green-700',
  },
];

// Logo component with safe fallback
const LogoImage = ({ src, title, gradient }) => {
  const [error, setError] = useState(false);

  return (
    <div
      className={`w-[66px] h-[66px] rounded-2xl bg-gradient-to-br ${gradient}
      p-[2px] shrink-0 shadow-md group-hover:scale-105
      group-hover:rotate-2 transition-all duration-300`}
    >
      <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center p-2 overflow-hidden">
        {!error ? (
          <img
            src={src}
            alt={title}
            className="w-full h-full object-contain"
            onError={() => setError(true)}
          />
        ) : (
          <span className="text-2xl font-extrabold text-gray-800">
            {title.charAt(0)}
          </span>
        )}
      </div>
    </div>
  );
};

const ImportantLinks = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#F4F6FC] via-[#F8F3F0] to-[#EDF2FA]">

      {/* Background Decorations */}
      <div className="absolute -top-40 -right-32 w-[450px] h-[450px] bg-blue-300/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="absolute top-[40%] -left-40 w-[400px] h-[400px] bg-purple-300/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="absolute -bottom-40 right-[20%] w-[400px] h-[400px] bg-pink-300/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-white
          bg-gradient-to-r from-[#1717B0] to-[#34BDD9]
          px-4 py-2 rounded-full shadow-lg shadow-blue-900/10
          w-fit mb-7 border border-white/30">

          <span className="font-semibold">Home</span>
          <span className="text-white/70">/</span>
          <span className="font-medium">Important Links</span>
        </div>

        {/* Page Heading */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">

            <div className="w-1.5 h-9 rounded-full bg-gradient-to-b from-blue-600 to-cyan-400" />

            <h2 className="text-2xl sm:text-3xl font-extrabold
              tracking-tight text-slate-800">
              Important Links
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-500 ml-5">
            Quick access to important NTPC and NML portals.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">

          {LINKS_DATA.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${item.title}`}
              className="group relative bg-white/90 backdrop-blur-md
                rounded-2xl p-5 sm:p-6
                border border-slate-200/80
                shadow-[0_4px_20px_rgba(15,23,42,0.04)]
                hover:shadow-[0_15px_40px_rgba(15,23,42,0.12)]
                hover:-translate-y-1.5 hover:border-slate-300
                transition-all duration-300 overflow-hidden flex flex-col"
            >

              {/* Top Gradient Border */}
              <div className={`absolute top-0 left-0 right-0 h-[3px]
                bg-gradient-to-r ${item.gradient}
                opacity-70 group-hover:h-1.5 transition-all duration-300`} />

              {/* Background Circle */}
              <div className={`absolute -top-16 -right-16 w-40 h-40
                rounded-full bg-gradient-to-br ${item.gradient}
                opacity-[0.04] group-hover:opacity-[0.10]
                group-hover:scale-125 transition-all duration-500`} />

              {/* Card Content */}
              <div className="relative flex items-start gap-4">

                {/* Logo */}
                <LogoImage
                  src={item.logo}
                  title={item.title}
                  gradient={item.gradient}
                />

                {/* Title & Description */}
                <div className="flex-1 min-w-0 pt-1">

                  <h3 className="text-lg sm:text-xl font-bold
                    font-['Poppins'] text-slate-800
                    leading-snug tracking-tight
                    group-hover:text-blue-800 transition-colors duration-300">

                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-slate-500
                    mt-2 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>

                </div>

                {/* Arrow */}
                <div className="w-8 h-8 rounded-full bg-slate-100
                  flex items-center justify-center shrink-0
                  group-hover:bg-slate-900 transition-all duration-300">

                  <svg
                    className="w-4 h-4 text-slate-600
                      group-hover:text-white group-hover:translate-x-0.5
                      transition-all duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 12h14m-7-7 7 7-7 7"
                    />
                  </svg>
                </div>

              </div>

              {/* Card Footer */}
              <div className="relative mt-6 pt-4 border-t border-slate-100
                flex items-center justify-between gap-2">

                <span className="text-[10px] sm:text-[11px]
                  font-semibold text-slate-400 uppercase
                  tracking-[1.2px]">
                  Quick Access Portal
                </span>

                <span className={`inline-flex items-center gap-2
                  px-4 py-2 rounded-full ${item.bg} ${item.text}
                  text-xs font-bold
                  group-hover:bg-slate-900 group-hover:text-white
                  transition-all duration-300`}>

                  Visit Portal

                  <svg
                    className="w-3.5 h-3.5 group-hover:translate-x-1
                      transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </span>

              </div>

            </a>
          ))}

        </div>

        {/* Bottom Footer */}
        <div className="mt-10 flex flex-col sm:flex-row
          items-center justify-center gap-2 text-center
          text-[11px] sm:text-xs text-slate-500">

          <svg
            className="w-4 h-4 text-blue-500 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>

          All links open in a new browser tab. Some portals require NTPC internal network access.

        </div>

      </div>
    </div>
  );
};

export default ImportantLinks;
