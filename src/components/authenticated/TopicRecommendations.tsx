import React from 'react';
import { Compass, Hash, RotateCcw } from 'lucide-react';

interface TopicRecommendationsProps {
  userInterests?: string[];
  onSelectTopic: (topic: string) => void;
  selectedTopic?: string;
}

const DEFAULT_TOPICS = [
  'Kokapet & Neopolis',
  'RERA & Legal',
  'Construction Updates',
  'Rental Yield & ROI',
  'Gated Communities',
  'Architecture & Vaastu'
];

export const TopicRecommendations: React.FC<TopicRecommendationsProps> = ({
  userInterests = [],
  onSelectTopic,
  selectedTopic = 'ALL'
}) => {
  const topics = React.useMemo(() => {
    if (userInterests && userInterests.length > 0) {
      return userInterests.slice(0, 6);
    }
    return DEFAULT_TOPICS;
  }, [userInterests]);

  const hasFilter = selectedTopic && selectedTopic !== 'ALL';

  return (
    <div className="ps-arch-card p-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E4DC]">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#B88924]" />
          <h3 className="text-xs font-display font-extrabold uppercase tracking-wider text-[#111622]">
            Discussion Topics
          </h3>
        </div>
        {hasFilter ? (
          <button
            type="button"
            onClick={() => onSelectTopic('ALL')}
            className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#9D731B] bg-[#FBF5E4] hover:bg-[#F6EAD0] px-2.5 py-0.5 rounded-full border border-[#E8D5A3] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            Reset
          </button>
        ) : (
          <span className="text-[10px] font-mono font-bold text-[#5C6473] bg-[#F9F8F5] px-2.5 py-0.5 rounded-full border border-[#E7E4DC]">
            Filter
          </span>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {topics.map(topicName => {
          const isSelected = selectedTopic === topicName;
          return (
            <button
              key={topicName}
              type="button"
              onClick={() => onSelectTopic(isSelected ? 'ALL' : topicName)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-[#111622] text-white shadow-xs'
                  : 'bg-[#F9F8F5] hover:bg-[#FBF5E4] text-[#111622] border border-[#E7E4DC] hover:border-[#E8D5A3]'
              }`}
            >
              <Hash className={`w-3 h-3 ${isSelected ? 'text-[#E8D5A3]' : 'text-[#B88924]'}`} />
              <span className="truncate max-w-[150px]">{topicName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
