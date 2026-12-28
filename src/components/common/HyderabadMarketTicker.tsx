import React from 'react';
import { HYDERABAD_CORRIDORS, useSelectedCorridor } from '../../shared/corridors';
import { ShieldCheck } from 'lucide-react';

export const HyderabadMarketTicker: React.FC = () => {
  const [selectedCorridor, setSelectedCorridor] = useSelectedCorridor();
  const corridors = HYDERABAD_CORRIDORS.filter(c => c.id !== 'Hyderabad');

  return (
    <div className="w-full border-y border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0E131F] transition-colors">
      <div className="max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-2 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#0E131F] dark:text-white">
            HYDERABAD INDEX
          </span>
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 hidden sm:inline">
            Q4 2027
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-5 shrink-0">
          {corridors.map(c => {
            const active = selectedCorridor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCorridor(c.id)}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-mono transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0E131F] text-white dark:bg-[#C89D3C] dark:text-[#0E131F] font-semibold'
                    : 'hover:bg-slate-100 dark:hover:bg-white/5 text-[#0E131F] dark:text-slate-200'
                }`}
              >
                <span className="uppercase tracking-wider font-semibold">{c.shortLabel}</span>
                <span className={active ? 'text-[#E5C983] dark:text-[#0E131F]' : 'text-slate-600 dark:text-slate-400'}>
                  {c.avgPrice}
                </span>
                <span className={`text-[10px] font-bold ${active ? 'text-emerald-400 dark:text-emerald-900' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  ▲ {c.yoyTrend.replace(' YoY', '')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden 2xl:flex items-center gap-1.5 text-[10px] font-mono text-[#B4842A] dark:text-[#E5C983] shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="uppercase tracking-wider font-semibold">TG-RERA Audited Feed</span>
        </div>
      </div>
    </div>
  );
};
