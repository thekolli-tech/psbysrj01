import React from 'react';
import { CommunityPost } from '../../types';
import { Flame, MessageSquare, ArrowBigUp } from 'lucide-react';

interface TrendingDiscussionsProps {
  posts: CommunityPost[];
  onOpenDetail: (postId: string) => void;
}

export const TrendingDiscussions: React.FC<TrendingDiscussionsProps> = ({
  posts,
  onOpenDetail
}) => {
  const trending = React.useMemo(() => {
    const combined = [...(posts || [])];
    return combined
      .sort((a, b) => {
        const scoreA = (a.upvotes || 0) * 2 + (a.commentsCount || 0);
        const scoreB = (b.upvotes || 0) * 2 + (b.commentsCount || 0);
        return scoreB - scoreA;
      })
      .slice(0, 4);
  }, [posts]);

  return (
    <div className="ps-arch-card p-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E4DC]">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-[#B88924]" />
          <h3 className="text-xs font-display font-extrabold uppercase tracking-wider text-[#111622]">
            Trending Discussions
          </h3>
        </div>
        <span className="text-[10px] font-mono font-bold text-[#5C6473]">01–04</span>
      </div>

      <div className="mt-3 divide-y divide-[#E7E4DC]/80">
        {trending.length === 0 ? (
          <p className="text-xs text-[#5C6473] py-2">No trending topics yet.</p>
        ) : (
          trending.map((post, idx) => (
            <div
              key={post.id}
              onClick={() => onOpenDetail(post.id)}
              className="py-2.5 first:pt-0 last:pb-0 group cursor-pointer"
            >
              <div className="flex items-start gap-2.5">
                <span className="text-xs font-mono font-bold text-[#B88924] w-5 shrink-0 pt-0.5">
                  0{idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-display font-bold text-[#111622] group-hover:text-[#B88924] transition-colors line-clamp-2 leading-snug">
                    {post.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-1 text-[11px] font-mono text-[#5C6473]">
                    <span className="flex items-center gap-1">
                      <ArrowBigUp className="w-3.5 h-3.5 text-[#B88924]" />
                      {post.upvotes || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-[#5C6473]" />
                      {post.commentsCount || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
