import React from 'react';
import { useSelectedCorridor } from '../../shared/corridors';
import { ShieldCheck, FileSearch, MessageSquareText, MapPin } from 'lucide-react';

interface AdvisorHorizonBannerProps {
  onRequestReraCheck: (corridor: string) => void;
  onOpenDesk: (corridor: string) => void;
}

export const AdvisorHorizonBanner: React.FC<AdvisorHorizonBannerProps> = ({
  onRequestReraCheck,
  onOpenDesk
}) => {
  const [corridor, , metric] = useSelectedCorridor();

  return (
    <div className="ps-obsidian-card relative overflow-hidden p-5 sm:p-6 text-white">
      {/* Bespoke Architectural Skyline Line-Art Watermark */}
      <svg
        className="absolute right-0 bottom-0 h-full w-64 text-[#C89D3C]/20 pointer-events-none select-none"
        viewBox="0 0 260 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M20 140V84H54V140M64 140V46H104V140M114 140V22H164V140M174 140V58H212V140M222 140V92H250V140"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M124 38H154M124 52H154M124 66H154M124 80H154M74 62H94M74 76H94M74 90H94M184 74H202M184 88H202"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />
        <line x1="139" y1="22" x2="139" y2="8" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="139" cy="6" r="2" fill="currentColor" />
      </svg>

      {/* Subtle radial brass ambient highlight */}
      <div
        className="absolute -top-20 -left-16 w-64 h-64 rounded-full pointer-events-none opacity-20"
        style={{ background: 'radial-gradient(circle, rgba(200, 157, 60, 0.5) 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-4 sm:gap-5">
        <div className="flex items-start gap-4 min-w-0">
          {/* Double-ring Monogram Crest */}
          <div className="relative shrink-0 p-0.5 rounded-2xl border border-[#C89D3C]/45 bg-white/5">
            <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#1C263B] to-[#090D16] text-[#E5C983] font-display font-extrabold text-sm flex items-center justify-center border border-[#C89D3C]/30">
              SRJ
            </div>
            <span
              className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#0E131F]"
              title="Principal Advisor Online"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C89D3C] font-semibold">
                PRIVATE ADVISORY DESK
              </span>
              <span className="text-white/20">•</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ONLINE
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display font-bold text-lg text-white tracking-tight">
                Swamy Reddy Javidi
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-[#C89D3C]/40 text-[10px] font-mono text-[#E5C983]">
                <ShieldCheck className="w-3 h-3 text-[#E5C983]" />
                Principal Advisor
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-slate-300 text-[10px] font-mono">
                <MapPin className="w-2.5 h-2.5 text-[#C89D3C]" />
                {corridor}
              </span>
            </div>

            <p className="text-[12.5px] text-slate-300 leading-relaxed max-w-2xl">
              {metric.advisoryNote}
            </p>
          </div>
        </div>

        {/* Right: Live Price Sparkline + Actions */}
        <div className="flex flex-wrap items-center justify-between 2xl:justify-end gap-3 shrink-0 pt-2 2xl:pt-0 border-t border-white/10 2xl:border-t-0">
          {/* Micro Sparkline Metric Pill */}
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
            <div>
              <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">
                {metric.shortLabel} Index
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono font-bold text-sm text-white">{metric.avgPrice}</span>
                <span className="font-mono text-[10.5px] font-semibold text-emerald-400">{metric.yoyTrend}</span>
              </div>
            </div>
            <svg width="54" height="22" viewBox="0 0 54 22" fill="none" aria-hidden="true">
              <path
                d="M2 18 L12 15 L22 16 L32 10 L42 8 L52 3"
                stroke="#E5C983"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="52" cy="3" r="2.2" fill="#34D399" />
            </svg>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRequestReraCheck(corridor)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <FileSearch className="w-3.5 h-3.5 text-[#E5C983]" />
              <span>RERA Check</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDesk(corridor)}
              className="px-4 py-2 rounded-xl liquid-gold-pill text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquareText className="w-3.5 h-3.5 text-[#664607]" />
              <span>1:1 Desk</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
