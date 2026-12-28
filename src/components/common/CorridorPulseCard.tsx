import React, { useState } from 'react';
import { TrendingUp, Calculator, ShieldCheck } from 'lucide-react';
import { HYDERABAD_CORRIDORS, useSelectedCorridor } from '../../shared/corridors';

const CORRIDOR_ECONOMICS: Record<string, { cagr: number; yieldPct: number; spark: string }> = {
  'Neopolis & Kokapet': { cagr: 0.148, yieldPct: 0.041, spark: 'M2 16 L10 13 L18 14 L26 9 L34 6 L42 2' },
  'Financial District': { cagr: 0.116, yieldPct: 0.047, spark: 'M2 15 L10 14 L18 11 L26 10 L34 7 L42 4' },
  'Tellapur & Kollur': { cagr: 0.097, yieldPct: 0.038, spark: 'M2 17 L10 15 L18 13 L26 12 L34 9 L42 6' },
  'Gachibowli & Kondapur': { cagr: 0.085, yieldPct: 0.049, spark: 'M2 14 L10 13 L18 12 L26 10 L34 8 L42 6' },
  'Hyderabad': { cagr: 0.124, yieldPct: 0.043, spark: 'M2 16 L10 13 L18 12 L26 9 L34 7 L42 3' }
};

export const CorridorPulseCard: React.FC = () => {
  const [selectedCorridor, setSelectedCorridor, activeMetric] = useSelectedCorridor();
  const [capitalCr, setCapitalCr] = useState<number>(2.5);
  const rows = HYDERABAD_CORRIDORS.filter(c => c.id !== 'Hyderabad');

  const econ = CORRIDOR_ECONOMICS[selectedCorridor] || CORRIDOR_ECONOMICS['Hyderabad'];
  const projected5YrCr = capitalCr * Math.pow(1 + econ.cagr, 5);
  const monthlyRentalLakhs = (capitalCr * 100 * econ.yieldPct) / 12;

  return (
    <div className="ps-arch-card p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#0E131F]/[0.07]">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#B4842A]" />
          <h3 className="text-[11px] font-display font-extrabold uppercase tracking-[0.14em] text-[#0E131F]">
            Corridor Intelligence
          </h3>
        </div>
        <span className="text-[10px] font-mono font-semibold text-[#664607] bg-[#FBF6EA] px-2.5 py-0.5 rounded-full border border-[#D8B96A]/60">
          Q4 2027
        </span>
      </div>

      {/* Interactive Corridor Selector Rows */}
      <div className="divide-y divide-[#0E131F]/[0.06]">
        {rows.map(loc => {
          const isActive = selectedCorridor === loc.id;
          const itemEcon = CORRIDOR_ECONOMICS[loc.id] || CORRIDOR_ECONOMICS['Hyderabad'];
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelectedCorridor(loc.id)}
              className={`w-full text-left flex items-center justify-between gap-2.5 py-2.5 px-2 -mx-2 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#FBF6EA]/90 dark:bg-[#C89D3C]/15'
                  : 'hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#B4842A] shrink-0" />}
                  <span className="font-display font-bold text-xs text-[#0E131F] truncate">
                    {loc.shortLabel}
                  </span>
                </div>
                <div className="text-[11px] text-[#5C6473] font-mono mt-0.5">
                  <span className="font-semibold text-[#0E131F]">{loc.avgPrice}</span>
                </div>
              </div>

              <svg width="42" height="18" viewBox="0 0 44 20" fill="none" className="shrink-0" aria-hidden="true">
                <path
                  d={itemEcon.spark}
                  stroke={isActive ? '#B4842A' : '#10B981'}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="text-right shrink-0">
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 font-mono">
                  {loc.yoyTrend}
                </div>
                <div className="text-[10px] text-[#5C6473] font-mono">
                  {loc.occupancy}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive 5-Year Yield & Appreciation Estimator */}
      <div className="pt-3 border-t border-[#0E131F]/[0.07] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#B4842A]">
            <Calculator className="w-3 h-3" />
            <span>5-Yr Yield Estimator</span>
          </span>
          <span className="text-[11px] font-mono font-bold text-[#0E131F]">
            ₹{capitalCr.toFixed(1)} Cr
          </span>
        </div>

        <input
          type="range"
          min={1}
          max={10}
          step={0.5}
          value={capitalCr}
          onChange={e => setCapitalCr(parseFloat(e.target.value))}
          className="w-full accent-[#B4842A] cursor-pointer h-1.5 bg-slate-200 dark:bg-white/15 rounded-lg"
          aria-label="Investment Capital in Crores"
        />

        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
            <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#5C6473]">
              2031 Est. Value
            </div>
            <div className="font-mono font-bold text-xs text-[#0E131F] mt-0.5">
              ₹{projected5YrCr.toFixed(2)} Cr
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
            <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#5C6473]">
              Est. Rent / Mo
            </div>
            <div className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
              ₹{monthlyRentalLakhs.toFixed(2)} L
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-[#5C6473] pt-0.5">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#B4842A]" />
            {activeMetric.reraActiveCount} TG-RERA Active
          </span>
          <span>{(econ.yieldPct * 100).toFixed(1)}% Gross Yield</span>
        </div>
      </div>
    </div>
  );
};
