import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Radio, Calendar, Video, Check } from 'lucide-react';

interface UpcomingLiveSessionsProps {
  onJoinSession?: () => void;
}

export const UpcomingLiveSessions: React.FC<UpcomingLiveSessionsProps> = ({
  onJoinSession
}) => {
  const { conference, showToast } = useApp();
  const [reserved, setReserved] = useState(false);

  const sessionTitle =
    conference?.title || 'Q4 2027 Neopolis & Financial District RERA Audit Briefing';

  const handleReserve = () => {
    setReserved(true);
    showToast?.('Seat reserved for the upcoming Property Studio briefing.');
    if (onJoinSession) onJoinSession();
  };

  return (
    <div className="ps-arch-card p-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E4DC]">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
          <h3 className="text-xs font-display font-extrabold uppercase tracking-wider text-[#111622]">
            Live & Latest Sessions
          </h3>
        </div>
        <span className="text-[10px] font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
          {conference?.id ? 'LIVE' : 'UPCOMING'}
        </span>
      </div>

      <div className="mt-3 p-3.5 bg-gradient-to-br from-[#FBF5E4]/80 to-[#F9F8F5] dark:from-[#1E273B] dark:to-[#141B2B] rounded-2xl border border-[#E8D5A3]/70 dark:border-[#C89D3C]/35 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-[#5C6473]">
          <span className="flex items-center gap-1 font-mono font-semibold text-[#111622]">
            <Calendar className="w-3 h-3 text-[#B88924]" />
            <span>Thu · 19:30 IST</span>
          </span>
          <span className="px-2 py-0.5 bg-white text-[#9D731B] border border-[#E8D5A3] font-mono font-bold rounded-full text-[9px]">
            Executive Briefing
          </span>
        </div>

        <h4 className="text-xs font-display font-bold text-[#111622] leading-snug">
          {sessionTitle}
        </h4>

        <button
          type="button"
          onClick={handleReserve}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            reserved
              ? 'bg-[#111622] text-[#E8D5A3] border border-[#111622]'
              : 'ps-gold-cta'
          }`}
        >
          {reserved ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Seat Reserved</span>
            </>
          ) : (
            <>
              <Video className="w-3.5 h-3.5 text-[#664607]" />
              <span>Reserve 1-Click Seat</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
