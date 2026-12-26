// src/components/PieChart/Analysis_Cards/ChartCard.jsx
import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';

// [light, dark] gradient stops per segment
const GRADS = [
  ['#5eead4', '#0d9488'], // teal   (KDCMP)
  ['#fbbf24', '#f97316'], // orange (CBCMP)
  ['#60a5fa', '#2563eb'],
  ['#c084fc', '#7e22ce'],
  ['#fde68a', '#f59e0b'],
];
const DOT = ['#14d6c4', '#fb923c', '#3b82f6', '#a855f7', '#fbbf24'];

function polarToCartesian(cx, cy, r, angle) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function donutPath(cx, cy, innerR, outerR, startAngle, endAngle) {
  if (endAngle - startAngle >= 360) endAngle = startAngle + 359.99;
  const so = polarToCartesian(cx, cy, outerR, endAngle);
  const eo = polarToCartesian(cx, cy, outerR, startAngle);
  const si = polarToCartesian(cx, cy, innerR, startAngle);
  const ei = polarToCartesian(cx, cy, innerR, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${so.x} ${so.y}`,
    `A ${outerR} ${outerR} 0 ${large} 0 ${eo.x} ${eo.y}`,
    `L ${si.x} ${si.y}`,
    `A ${innerR} ${innerR} 0 ${large} 1 ${ei.x} ${ei.y}`,
    'Z',
  ].join(' ');
}

const ChartCard = ({ config, pos }) => {
  const { labels, data } = useMemo(
    () => (config?.getData ? config.getData(pos) : { labels: [], data: [] }),
    [config, pos]
  );
  const total = data.reduce((a, b) => a + b, 0);

  if (config.comingSoon) {
    return (
      <div className="nm-glass border-dashed  p-5 h-full flex flex-col items-center justify-center">
        <div className="text-4xl mb-3 opacity-60">{config.icon}</div>
        <h3 className="text-sm font-bold text-white">{config.title}</h3>
        <p className="text-xs text-blue-200 mt-1">Coming soon</p>
      </div>
    );
  }

  let acc = 0;
  const segments = labels.map((label, i) => {
    const start = acc;
    const angle = total ? (data[i] / total) * 360 : 0;
    acc += angle;
    return { label, value: data[i], i, startAngle: start, endAngle: acc };
  });

  return (
    <Link to={`/chart/${config.id}`} className="block h-full">
      <div className="nm-glass p-5 h-full flex flex-col hover:shadow-[0_0_34px_rgba(96,165,250,.55)] transition-shadow">
        <h2 className="flex items-center gap-3 text-white font-semibold text-lg">
          <BarChart3 size={22} className="text-sky-300" />
          PO Dashboard (CBCMP &amp; KDCMP)
        </h2>

        <div className="flex-1 flex items-center gap-5 mt-4">
          <div className="relative w-[150px] h-[150px] shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(56,189,248,.55)]">
              <defs>
                {GRADS.map(([a, b], k) => (
                  <linearGradient key={k} id={`nm-seg-${k}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={a} />
                    <stop offset="100%" stopColor={b} />
                  </linearGradient>
                ))}
              </defs>
              {segments.map((s) => (
                <path
                  key={s.i}
                  d={donutPath(50, 50, 33, 48, s.startAngle, s.endAngle)}
                  fill={`url(#nm-seg-${s.i % GRADS.length})`}
                  stroke="#0b1250"
                  strokeWidth="1.2"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[34px] font-extrabold text-white leading-none">{total}</span>
              <span className="text-xs text-blue-100 mt-1">Total POs</span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            {segments.slice(0, 4).map((s) => (
              <div key={s.i} className="flex items-center gap-3 text-lg">
                <span
                  className="w-5 h-5 rounded-full shrink-0"
                  style={{ background: DOT[s.i % DOT.length], boxShadow: `0 0 12px ${DOT[s.i % DOT.length]}` }}
                />
                <span className="font-semibold text-white truncate">{s.label}</span>
                <span className="ml-auto font-bold text-white pl-4">{s.value}</span>
              </div>
            ))}
            {segments.length > 4 && (
              <div className="text-xs text-blue-200 italic">+{segments.length - 4} more…</div>
            )}
            <p className="text-sm font-semibold text-blue-50 pt-1 leading-snug">
              Since Inception<br />(2023)
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ChartCard;