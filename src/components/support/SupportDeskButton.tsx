import React from 'react';
import { LifeBuoy } from 'lucide-react';

interface SupportDeskButtonProps {
  onClick: () => void;
  isOpen: boolean;
}

export const SupportDeskButton: React.FC<SupportDeskButtonProps> = ({ onClick, isOpen }) => {
  if (isOpen) return null;

  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 md:bottom-5 right-3.5 sm:right-5 z-40 w-11 h-11 flex items-center justify-center bg-[#111622]/95 hover:bg-[#111622] text-white rounded-full shadow-[0_12px_28px_-8px_rgba(17,22,34,0.45)] border border-[#E8D5A3]/70 active:scale-95 transition-all group cursor-pointer backdrop-blur-md"
      title="Property Studio Official Support Desk & Secretariat (Audit · RERA · Desk)"
      aria-label="Official Support Desk"
    >
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#CFA13B] to-[#B88924] text-[#111622] flex items-center justify-center font-bold relative shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
        <LifeBuoy className="w-4 h-4" />
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-[#111622]" />
      </div>
    </button>
  );
};
