import React from 'react';
import { Filter, X } from 'lucide-react';

export const FEED_CATEGORY_FILTERS = [
  'ALL',
  'General Discussion',
  'Construction',
  'Legal & RERA',
  'Property Investment',
  'Rental Yield',
  'Architecture & Vaastu',
  'Interior Design',
  'Land & Plotting',
  'Market Trends',
  'Luxury Properties'
] as const;

export type FeedCategoryFilter = (typeof FEED_CATEGORY_FILTERS)[number];

interface FeedFiltersProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const FeedFilters: React.FC<FeedFiltersProps> = ({
  selectedCategory,
  onSelectCategory
}) => {
  return (
    <div className="py-2 px-3 sm:px-4 bg-white/25 flex items-center gap-2 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#5C6473] shrink-0 pr-2 border-r border-[#0E131F]/10">
        <Filter className="w-3 h-3 text-[#B4842A]" />
        <span className="hidden sm:inline">Topics</span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {FEED_CATEGORY_FILTERS.map(cat => {
          const isSelected = selectedCategory === cat || (cat === 'ALL' && (!selectedCategory || selectedCategory === 'ALL'));
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`shrink-0 px-3 py-1 rounded-full text-[11.5px] font-medium transition-all duration-150 cursor-pointer flex items-center gap-1 ${
                isSelected
                  ? 'bg-[#0E131F] text-white shadow-xs border border-[#0E131F]'
                  : 'bg-white/60 hover:bg-white text-[#5C6473] hover:text-[#0E131F] border border-[#0E131F]/8'
              }`}
            >
              <span>{cat === 'ALL' ? 'All Topics' : cat}</span>
              {isSelected && cat !== 'ALL' && (
                <span
                  onClick={e => {
                    e.stopPropagation();
                    onSelectCategory('ALL');
                  }}
                  className="hover:bg-white/20 rounded-full p-0.5 ml-0.5 inline-flex"
                >
                  <X className="w-3 h-3 text-slate-300 hover:text-white" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
