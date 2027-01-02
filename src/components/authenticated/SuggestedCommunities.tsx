import React, { useState } from 'react';
import { CommunityHub } from '../../types';
import { Building, Users, Check, Plus } from 'lucide-react';

interface SuggestedCommunitiesProps {
  communities: CommunityHub[];
  onSelectCommunity: (communityId: string) => void;
  onJoinCommunity?: (communityId: string) => Promise<any>;
  onLeaveCommunity?: (communityId: string) => Promise<any>;
  onViewAll?: () => void;
}

const FEATURED_CIRCLES: Array<{ id: string; name: string; memberCount: number }> = [
  { id: 'aparna-zenon', name: 'Aparna Zenon', memberCount: 412 },
  { id: 'kokapet-neopolis', name: 'Kokapet Neopolis', memberCount: 685 }
];

export const SuggestedCommunities: React.FC<SuggestedCommunitiesProps> = ({
  communities,
  onSelectCommunity,
  onJoinCommunity,
  onLeaveCommunity,
  onViewAll
}) => {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [localJoined, setLocalJoined] = useState<Record<string, boolean>>({});

  const combinedCommunities = React.useMemo(
    () => (communities || []).filter(c => c.status === 'APPROVED'),
    [communities]
  );

  const displayCommunities = React.useMemo(() => {
    if (combinedCommunities.length > 0) return combinedCommunities.slice(0, 4);
    return FEATURED_CIRCLES.map(c => ({
      id: c.id,
      name: c.name,
      description: 'Gated Community Intelligence Circle',
      category: 'Gated Community',
      memberCount: c.memberCount,
      status: 'APPROVED' as const,
      membershipStatus: localJoined[c.id] ? ('ACTIVE' as const) : ('NONE' as const)
    }));
  }, [combinedCommunities, localJoined]);

  const handleToggleJoin = async (e: React.MouseEvent, comm: any) => {
    e.stopPropagation();
    const isJoined = comm.membershipStatus === 'ACTIVE' || Boolean(localJoined[comm.id]);
    setLoadingId(comm.id);
    try {
      if (combinedCommunities.length === 0) {
        setLocalJoined(prev => ({ ...prev, [comm.id]: !isJoined }));
        return;
      }
      if (isJoined && onLeaveCommunity) {
        await onLeaveCommunity(comm.id);
      } else if (!isJoined && onJoinCommunity) {
        await onJoinCommunity(comm.id);
      } else {
        setLocalJoined(prev => ({ ...prev, [comm.id]: !isJoined }));
      }
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="ps-arch-card p-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E4DC]">
        <div className="flex items-center gap-2">
          <Building className="w-4 h-4 text-[#B88924]" />
          <h3 className="text-xs font-display font-extrabold uppercase tracking-wider text-[#111622]">
            Suggested Communities
          </h3>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11px] font-bold text-[#B88924] hover:text-[#9D731B] transition-colors cursor-pointer"
          >
            View All
          </button>
        )}
      </div>

      <div className="mt-2 divide-y divide-[#0E131F]/[0.06]">
        {displayCommunities.map(comm => {
          const isJoined = comm.membershipStatus === 'ACTIVE' || Boolean(localJoined[comm.id]);
          const isLoading = loadingId === comm.id;
          return (
            <div
              key={comm.id}
              onClick={() => onSelectCommunity(comm.id)}
              className="group flex items-center justify-between gap-2.5 py-2.5 px-2 -mx-2 rounded-xl hover:bg-[#0E131F]/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#0E131F] border border-[#C89D3C]/40 flex items-center justify-center font-display font-bold text-xs text-[#E5C983] shrink-0">
                  {comm.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-display font-bold text-[#0E131F] truncate">
                    {comm.name}
                  </span>
                  <span className="block text-[11px] font-mono text-[#5C6473] flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#5C6473]" />
                    {(comm.memberCount || 1) + (localJoined[comm.id] ? 1 : 0)} members
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={e => handleToggleJoin(e, comm)}
                disabled={isLoading}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold transition-all duration-150 cursor-pointer shrink-0 ${
                  isJoined
                    ? 'liquid-gold-pill text-[#664607]'
                    : 'bg-white/80 hover:bg-[#0E131F] text-[#0E131F] hover:text-white border border-[#0E131F]/15'
                }`}
              >
                {isJoined ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Joined</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    <span>Join</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
