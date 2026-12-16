import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Megaphone, Gavel, Trophy, ArrowRight } from 'lucide-react';

// DATE PARSER — unchanged
const parseDate = (dateStr) => {
  if (!dateStr || dateStr === 'NA' || dateStr === '-') return null;
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr;

  const str = String(dateStr).trim();
  const parts = str.split(/[-/.]/);

  if (parts.length === 3) {
    const p1 = parseInt(parts[0], 10);
    const p2 = parseInt(parts[1], 10);
    const p3 = parseInt(parts[2], 10);
    if (p1 > 1000) return new Date(Date.UTC(p1, p2 - 1, p3));
    return new Date(Date.UTC(p3, p2 - 1, p1));
  }

  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
};

// DATE DIFFERENCE — unchanged
const getDaysDiff = (date1, date2) => {
  const d1 = parseDate(date1);
  const d2 = parseDate(date2);
  if (!d1 || !d2) return null;
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

const ARROW_COLORS = ['#22d3ee', '#fb923c', '#fb923c'];

// 4 equal step columns + 3 narrow arrow columns (no scrolling needed)
const FLOW_COLUMNS = 'minmax(0,1fr) 24px minmax(0,1fr) 24px minmax(0,1fr) 24px minmax(0,1fr)';

const WorkFlowStatus = ({ workCases }) => {
  const navigate = useNavigate();

  // AVERAGE CALCULATIONS — unchanged
  const averages = useMemo(() => {
    let prToNit = [];
    let nitToBod = [];
    let bodToAward = [];

    workCases.forEach((row) => {
      const d1 = getDaysDiff(row.pr_date, row.nit_date);
      if (d1 !== null) prToNit.push(d1);

      const d2 = getDaysDiff(row.nit_date, row.technical_bod);
      if (d2 !== null) nitToBod.push(d2);

      const awardDate = row.loi_date || row.po_date;
      const d3 = getDaysDiff(row.technical_bod, awardDate);
      if (d3 !== null && d3 <= 30) bodToAward.push(d3);
    });

    const calcAvg = (arr) =>
      arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

    return {
      prToNit: calcAvg(prToNit),
      nitToBod: calcAvg(nitToBod),
      bodToAward: calcAvg(bodToAward),
    };
  }, [workCases]);

  // MILESTONES (color = glowing circle classes from index.css)
  const steps = [
    { id: 'PR',  label: 'PR',    sub: 'Requisition', icon: FileText,  color: 'nm-step-pr',    route: 'pr-nit' },
    { id: 'NIT', label: 'NIT',   sub: 'Tender',      icon: Megaphone, color: 'nm-step-nit',   route: 'nit-bod' },
    { id: 'BOD', label: 'BOD',   sub: 'Bid Opening', icon: Gavel,     color: 'nm-step-bod',   route: 'bod-award' },
    { id: 'AWD', label: 'Award', sub: 'Contract',    icon: Trophy,    color: 'nm-step-award', route: 'bod-award' },
  ];

  // DURATION VALUES
  const durations = [
    { label: 'PR to NIT',    value: averages.prToNit,    color: 'purple', route: 'pr-nit' },
    { label: 'NIT to BOD',   value: averages.nitToBod,   color: 'green',  route: 'nit-bod' },
    { label: 'BOD to Award', value: averages.bodToAward, color: 'orange', route: 'bod-award' },
  ];

  const durationStyles = {
    purple: 'bg-violet-400/15 border-violet-400 text-violet-200 hover:bg-violet-400/30 shadow-[0_0_14px_rgba(167,139,250,.35)]',
    green:  'bg-emerald-400/15 border-emerald-400 text-emerald-200 hover:bg-emerald-400/30 shadow-[0_0_14px_rgba(52,211,153,.35)]',
    orange: 'bg-orange-400/15 border-orange-400 text-orange-200 hover:bg-orange-400/30 shadow-[0_0_14px_rgba(251,146,60,.35)]',
  };

  return (
    <div className="nm-glass p-5 h-full flex flex-col group/flow">

      {/* WORKFLOW */}
      <div className="flex-1 flex items-center justify-center py-3">
        <div className="w-full">

          {/* MILESTONES AND HORIZONTAL ARROWS */}
          <div className="grid items-center" style={{ gridTemplateColumns: FLOW_COLUMNS }}>
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.id} className="contents">

                  {/* MILESTONE */}
                  <div
                    style={{ gridColumn: index * 2 + 1 }}
                    onClick={() => navigate(`/work-flow/${step.route}`)}
                    className="flex flex-col items-center text-center cursor-pointer group/node"
                  >
                    <div
                      className={`w-14 h-14 rounded-full ${step.color} text-white flex items-center justify-center border border-white/40 group-hover/node:scale-110 transition-all duration-300`}
                    >
                      <Icon size={26} strokeWidth={2.2} />
                    </div>

                    <h3 className="text-base md:text-lg font-bold text-white mt-2.5 leading-none">
                      {step.label}
                    </h3>
                    <span className="text-[11px] text-blue-100 mt-1 whitespace-nowrap">{step.sub}</span>
                  </div>

                  {/* HORIZONTAL ARROW */}
                  {index !== 3 && (
                    <div
                      style={{ gridColumn: index * 2 + 2 }}
                      className="flex items-center justify-center -mt-10"
                    >
                      <ArrowRight size={22} strokeWidth={2.5} style={{ color: ARROW_COLORS[index] }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* DURATION PILLS + LABELS (each centred between two steps) */}
          <div className="grid mt-5" style={{ gridTemplateColumns: FLOW_COLUMNS }}>
            {durations.map((duration, i) => (
              <div
                key={duration.label}
                style={{ gridColumn: i * 2 + 2 }}
                onClick={() => navigate(`/work-flow/${duration.route}`)}
                className="justify-self-center flex flex-col items-center cursor-pointer"
              >
                <div
                  className={`min-w-[84px] px-3 py-1.5 rounded-full border-2 ${durationStyles[duration.color]} flex items-center justify-center gap-1 hover:scale-110 transition-all duration-300`}
                >
                  <span className="text-xl font-extrabold leading-none ml-2">{duration.value}</span>
                  <span className="text-sm font-bold">D</span>
                </div>
                <span className="text-[11px] font-medium text-blue-100 mt-1 whitespace-nowrap">
                  {duration.label}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default WorkFlowStatus;