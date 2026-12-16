// src/components/Cards/KpiCard.jsx
import { useId } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const TONES = {
  blue:   { card: 'nm-kpi-blue',   icon: 'nm-icon-blue',   line: '#38bdf8' },
  purple: { card: 'nm-kpi-purple', icon: 'nm-icon-purple', line: '#c084fc' },
  green:  { card: 'nm-kpi-green',  icon: 'nm-icon-green',  line: '#2dd4bf' },
  orange: { card: 'nm-kpi-orange', icon: 'nm-icon-orange', line: '#fdba74' },
};

// Rising area sparkline (decorative, like the reference design)
const Spark = ({ color }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 120 56" preserveAspectRatio="none" className="w-32 h-14" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 50 C 20 46, 28 30, 48 36 S 78 20, 92 24 S 110 8, 120 4 L120 56 L0 56 Z" fill={`url(#${id})`} />
      <path
        d="M0 50 C 20 46, 28 30, 48 36 S 78 20, 92 24 S 110 8, 120 4"
        fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  );
};

const KpiCard = ({ title, value, icon, change, trend = 'up', subtitle = '', tone = 'blue' }) => {
  const t = TONES[tone] || TONES.blue;
  const Arrow = trend === 'down' ? TrendingDown : TrendingUp;
  const arrowColor = trend === 'down' ? 'text-rose-300' : 'text-emerald-300';

  return (
    <div className={`nm-kpi ${t.card} p-4 h-full min-h-[128px] flex items-center gap-4`}>
      <div className={`${t.icon} relative w-[72px] h-[72px] rounded-[20px] flex items-center justify-center shrink-0 text-white border border-white/40`}>
        {icon}
      </div>

      <div className="relative min-w-0 flex-1">
        <p className="text-[15px] font-medium text-white leading-tight">{title}</p>
        <p className="text-[32px] font-extrabold text-white leading-tight break-words">{value}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-white/80">
          {change && (
            <>
              <Arrow size={13} className={`${arrowColor} shrink-0`} />
              <span className={`font-bold ${arrowColor}`}>{change}</span>
            </>
          )}
          {subtitle && <span className="truncate">{subtitle}</span>}
        </p>
      </div>

      <div className="absolute right-3 bottom-2 hidden xl:block opacity-95 pointer-events-none">
        <Spark color={t.line} />
      </div>
    </div>
  );
};

export default KpiCard;