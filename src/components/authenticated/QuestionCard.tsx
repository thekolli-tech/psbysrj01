import React, { useEffect, useState } from 'react';
import { CommunityPost } from '../../types';
import { communityPostShareUrl } from '../../shared/communityEngagement';
import {
  HelpCircle,
  MessageSquare,
  ArrowBigUp,
  ArrowBigDown,
  Building,
  Bookmark,
  Share2,
  Check,
  ShieldCheck,
  Clock,
  BellPlus,
  BellRing
} from 'lucide-react';

interface QuestionCardProps {
  post: CommunityPost;
  onOpenDetail: (postId: string) => void;
  onUpvote?: (postId: string) => void;
  onVote?: (postId: string, nextVote: 1 | -1 | 0) => Promise<{ agreeCount?: number; disagreeCount?: number; userVote?: number } | void> | void;
  onFollow?: (postId: string) => Promise<{ following?: boolean } | void> | void;
  onBookmark?: (postId: string) => void;
  onShare?: (post: CommunityPost) => void;
  isBookmarked?: boolean;
}

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return 'Recently';
  const time = new Date(dateStr).getTime();
  if (isNaN(time)) return 'Recently';
  const diffSec = Math.floor((Date.now() - time) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return diffDays < 30 ? `${diffDays}d ago` : `${Math.floor(diffDays / 30)}mo ago`;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  post,
  onOpenDetail,
  onUpvote,
  onVote,
  onFollow,
  onBookmark,
  onShare,
  isBookmarked = false
}) => {
  const computedScore = (post.agreeCount ?? post.upvotes ?? 0) - (post.disagreeCount ?? 0);
  const [localVote, setLocalVote] = useState<number>(post.userVote || 0);
  const [localScore, setLocalScore] = useState<number>(computedScore);
  const [isFollowing, setIsFollowing] = useState<boolean>(Boolean((post as any).isFollowing));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLocalVote(post.userVote || 0);
    setLocalScore((post.agreeCount ?? post.upvotes ?? 0) - (post.disagreeCount ?? 0));
    setIsFollowing(Boolean((post as any).isFollowing));
  }, [post.id, post.userVote, post.agreeCount, post.disagreeCount, post.upvotes, (post as any).isFollowing]);

  const answersCount = post.commentsCount || (post as any).replies?.length || 0;
  const repliesList = Array.isArray((post as any).replies) ? (post as any).replies : [];
  const topAdvisorReply =
    repliesList.find(
      (r: any) =>
        r?.isAdvisor ||
        r?.authorRole === 'SUPER_ADMIN' ||
        r?.authorRole === 'DEVELOPER' ||
        r?.authorRole === 'RERA_AGENT' ||
        r?.authorRole === 'RERA_CONSULTANCY'
    ) || repliesList[0];

  const handleVote = async (e: React.MouseEvent, delta: 1 | -1) => {
    e.stopPropagation();
    const prevVote = localVote;
    const prevScore = localScore;
    const nextVote: 1 | -1 | 0 = localVote === delta ? 0 : delta;
    const adjustment = nextVote - prevVote;
    setLocalVote(nextVote);
    setLocalScore(prev => prev + adjustment);

    if (onVote) {
      try {
        const res = await onVote(post.id, nextVote);
        if (res && typeof res === 'object') {
          if (typeof res.agreeCount === 'number' || typeof res.disagreeCount === 'number') {
            setLocalScore((res.agreeCount ?? 0) - (res.disagreeCount ?? 0));
          }
          if (typeof res.userVote === 'number') {
            setLocalVote(res.userVote);
          }
        }
      } catch {
        setLocalVote(prevVote);
        setLocalScore(prevScore);
      }
    } else if (onUpvote) {
      onUpvote(post.id);
    }
  };

  const handleFollowClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onFollow) return;
    const prev = isFollowing;
    setIsFollowing(!prev);
    try {
      const res = await onFollow(post.id);
      if (res && typeof res === 'object' && typeof res.following === 'boolean') {
        setIsFollowing(res.following);
      }
    } catch {
      setIsFollowing(prev);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://psbysrj01.vercel.app';
    const shareUrl = communityPostShareUrl(origin, post.id);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: post.title, text: post.title, url: shareUrl });
        if (onShare) onShare(post);
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
    if (onShare) onShare(post);
  };

  return (
    <article
      onClick={() => onOpenDetail(post.id)}
      className="group ps-arch-card ps-arch-card-interactive p-4 sm:p-6 cursor-pointer flex gap-3 sm:gap-4 relative overflow-hidden text-[#111622]"
    >
      <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-[#CFA13B] to-[#B88924]" />

      {/* Reddit/Quora-Style Vertical Vote Rail */}
      <div
        onClick={e => e.stopPropagation()}
        className="flex flex-col items-center justify-start gap-0.5 py-2 px-1.5 ml-1 rounded-2xl bg-[#F9F8F5] dark:bg-white/5 border border-[#E7E4DC] dark:border-white/10 shrink-0 self-start"
      >
        <button
          type="button"
          onClick={e => handleVote(e, 1)}
          className={`p-1 rounded-xl transition-colors cursor-pointer ${
            localVote === 1
              ? 'bg-[#FBF5E4] text-[#9D731B]'
              : 'text-[#5C6473] hover:text-[#B88924] hover:bg-white/70'
          }`}
          title="Upvote"
          aria-label="Upvote"
          aria-pressed={localVote === 1}
        >
          <ArrowBigUp className={`w-5 h-5 ${localVote === 1 ? 'fill-current' : ''}`} />
        </button>

        <span
          className={`text-xs font-mono font-bold tabular-nums py-0.5 ${
            localVote === 1
              ? 'text-[#9D731B]'
              : localVote === -1
              ? 'text-indigo-600'
              : 'text-[#111622]'
          }`}
        >
          {localScore}
        </span>

        <button
          type="button"
          onClick={e => handleVote(e, -1)}
          className={`p-1 rounded-xl transition-colors cursor-pointer ${
            localVote === -1
              ? 'bg-indigo-100/80 text-indigo-700'
              : 'text-[#5C6473] hover:text-indigo-700 hover:bg-white/70'
          }`}
          title="Downvote"
          aria-label="Downvote"
          aria-pressed={localVote === -1}
        >
          <ArrowBigDown className={`w-5 h-5 ${localVote === -1 ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Main Card Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-3.5">

      {/* Top Metadata Row: Category Badge, Author, Timestamp, Bookmark */}
      <div className="flex items-center justify-between text-xs text-[#5C6473] pl-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 font-bold text-[#9D731B] bg-[#FBF5E4] px-2.5 py-0.5 rounded-full border border-[#E8D5A3] text-[10.5px]">
            <HelpCircle className="w-3 h-3 text-[#B88924]" />
            Property Q&A
          </span>

          <span className="text-[#E7E4DC]">•</span>
          <span className="text-[#111622] font-semibold">{post.authorName || 'Seeker'}</span>

          {post.communityName && (
            <>
              <span className="text-[#E7E4DC]">•</span>
              <span className="font-semibold text-[#111622] flex items-center gap-1">
                <Building className="w-3 h-3 text-[#B88924]" />
                {post.communityName}
              </span>
            </>
          )}

          <span className="text-[#E7E4DC]">•</span>
          <span className="text-[11px] font-mono text-[#5C6473] inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatRelativeTime(post.createdAt || (post as any).created_at)}
          </span>
        </div>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            if (onBookmark) onBookmark(post.id);
          }}
          className={`p-1.5 rounded-xl cursor-pointer transition-colors ${
            isBookmarked
              ? 'text-[#B88924] bg-[#FBF5E4] border border-[#E8D5A3]'
              : 'text-[#5C6473] hover:text-[#111622] hover:bg-[#F9F8F5]'
          }`}
          title={isBookmarked ? 'Bookmarked' : 'Bookmark question'}
          aria-label="Bookmark question"
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Headline */}
      <h3
        onClick={e => {
          e.stopPropagation();
          onOpenDetail(post.id);
        }}
        className="font-display text-[18px] sm:text-[20px] font-extrabold text-[#111622] group-hover:text-[#B88924] tracking-[-0.015em] leading-[1.35] pl-1.5 cursor-pointer transition-colors"
      >
        {post.title}
      </h3>

      {/* Summary Copy */}
      {post.content && (
        <p className="text-[13.5px] text-[#5C6473] line-clamp-2 leading-[1.6] pl-1.5 cursor-pointer">
          {post.content}
        </p>
      )}

      {/* Inline Verified Advisor Preview */}
      {topAdvisorReply && (
        <div className="ml-1.5 rounded-2xl bg-[#FBF5E4]/65 border border-[#E8D5A3]/80 px-3.5 py-2.5 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#B88924] shrink-0 mt-0.5" />
          <div className="min-w-0 text-xs">
            <div className="flex items-center gap-1.5 font-display font-bold text-[#111622]">
              <span>Verified Advisor Preview</span>
              <span className="text-[10px] font-mono font-semibold text-[#9D731B]">
                • {topAdvisorReply.authorName || 'Swamy Reddy Javidi'}
              </span>
            </div>
            <p className="text-[12.5px] text-[#5C6473] line-clamp-2 leading-relaxed mt-0.5">
              {topAdvisorReply.content || topAdvisorReply.body}
            </p>
          </div>
        </div>
      )}

      {/* Reddit-Style Rounded Action Bar (No Repost Button) */}
      <div className="flex items-center justify-between pt-2.5 border-t border-white/70 text-xs pl-1.5">
        <div className="flex items-center gap-2">
          {/* Unified Vote Pill [ ⇧ Score ⇩ ] */}
          <div
            onClick={e => e.stopPropagation()}
            className={`inline-flex items-center h-[34px] rounded-full px-1 border backdrop-blur-md transition-colors ${
              localVote === 1
                ? 'liquid-gold-pill text-[#664607]'
                : localVote === -1
                ? 'bg-indigo-100/75 border-indigo-200/85 text-indigo-800'
                : 'bg-white/65 border-white/85 text-[#0F1523] shadow-2xs'
            }`}
          >
            <button
              type="button"
              onClick={e => handleVote(e, 1)}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                localVote === 1 ? 'text-[#664607]' : 'text-[#5C6473] hover:text-[#664607]'
              }`}
              title="Upvote"
              aria-label="Upvote"
            >
              <ArrowBigUp className="w-4 h-4 fill-current" />
            </button>

            <span className="px-1.5 text-xs font-mono font-semibold tabular-nums">
              {localScore}
            </span>

            <button
              type="button"
              onClick={e => handleVote(e, -1)}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                localVote === -1 ? 'text-indigo-700' : 'text-[#5C6473] hover:text-indigo-700'
              }`}
              title="Downvote"
              aria-label="Downvote"
            >
              <ArrowBigDown className="w-4 h-4 fill-current" />
            </button>
          </div>

          {/* Comment Count Pill [ 💬 Count ] */}
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onOpenDetail(post.id);
            }}
            className="inline-flex items-center gap-1.5 h-[34px] px-3.5 bg-white/65 hover:bg-white/90 border border-white/85 backdrop-blur-md text-[#0F1523] rounded-full font-semibold cursor-pointer transition-colors shadow-2xs"
            title="Open thread drawer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#5C6473]" />
            <span className="font-mono font-semibold tabular-nums">{answersCount}</span>
          </button>

          {/* Follow Question Pill */}
          {onFollow && (
            <button
              type="button"
              onClick={handleFollowClick}
              className={`inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full font-semibold cursor-pointer transition-colors border backdrop-blur-md shadow-2xs ${
                isFollowing
                  ? 'liquid-gold-pill text-[#664607]'
                  : 'bg-white/65 hover:bg-white/90 border-white/85 text-[#0F1523]'
              }`}
              title={isFollowing ? 'Unfollow question' : 'Follow question'}
            >
              {isFollowing ? (
                <BellRing className="w-3.5 h-3.5 text-[#664607]" />
              ) : (
                <BellPlus className="w-3.5 h-3.5 text-[#5C6473]" />
              )}
              <span>{isFollowing ? 'Following' : 'Follow'}</span>
            </button>
          )}

          {/* Share Pill [ ↪ Share ] */}
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 h-[34px] px-3.5 bg-white/65 hover:bg-white/90 border border-white/85 backdrop-blur-md text-[#0F1523] rounded-full font-semibold cursor-pointer transition-colors shadow-2xs"
            title="Share or copy discussion link"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-[#5C6473]" />
            )}
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        {/* Right-aligned Answer Question → with subtle arrow translation on hover */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onOpenDetail(post.id);
          }}
          className="group/ans inline-flex items-center gap-1 text-[#111622] hover:text-[#B88924] font-display font-bold text-xs cursor-pointer transition-colors"
          title="Open thread and write answer"
        >
          <span>Answer Question</span>
          <span className="inline-block transition-transform duration-200 group-hover/ans:translate-x-1">
            →
          </span>
        </button>
      </div>
      </div>
    </article>
  );
};
