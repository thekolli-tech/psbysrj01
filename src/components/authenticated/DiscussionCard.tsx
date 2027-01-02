import React, { useEffect, useState } from 'react';
import { CommunityPost } from '../../types';
import { getSafeAvatar, DEFAULT_AVATAR } from '../../shared/avatar';
import { communityPostShareUrl } from '../../shared/communityEngagement';
import { parseYouTubeUrl } from '../../shared/mediaParser';
import {
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  CheckCircle2,
  ExternalLink,
  Link2,
  Play,
  ShieldCheck,
  Building,
  Clock,
  Pin,
  Check,
  Flag,
  HelpCircle,
  BellPlus,
  BellRing
} from 'lucide-react';

interface DiscussionCardProps {
  post: CommunityPost;
  onOpenDetail: (postId: string) => void;
  onUpvote?: (postId: string) => void;
  onVote?: (postId: string, nextVote: 1 | -1 | 0) => Promise<{ agreeCount?: number; disagreeCount?: number; userVote?: number } | void> | void;
  onFollow?: (postId: string) => Promise<{ following?: boolean } | void> | void;
  onBookmark?: (postId: string) => void;
  onShare?: (post: CommunityPost) => void;
  onReport?: (post: CommunityPost) => void;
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
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths}mo ago`;
}

export const DiscussionCard: React.FC<DiscussionCardProps> = ({
  post,
  onOpenDetail,
  onUpvote,
  onVote,
  onFollow,
  onBookmark,
  onShare,
  onReport,
  isBookmarked = false
}) => {
  const computedScore = (post.agreeCount ?? post.upvotes ?? 0) - (post.disagreeCount ?? 0);
  const [localVote, setLocalVote] = useState<number>(post.userVote || 0);
  const [localScore, setLocalScore] = useState<number>(computedScore);
  const [isFollowing, setIsFollowing] = useState<boolean>(Boolean((post as any).isFollowing));
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setLocalVote(post.userVote || 0);
    setLocalScore((post.agreeCount ?? post.upvotes ?? 0) - (post.disagreeCount ?? 0));
    setIsFollowing(Boolean((post as any).isFollowing));
  }, [post.id, post.userVote, post.agreeCount, post.disagreeCount, post.upvotes, (post as any).isFollowing]);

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

  const isQuestion = post.postType === 'QUESTION';
  const isPinned = Boolean(post.isPinned);

  // Extract top verified/advisor reply if present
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

  return (
    <article
      onClick={() => onOpenDetail(post.id)}
      className="group relative ps-arch-card ps-arch-card-interactive p-4 sm:p-6 cursor-pointer flex gap-3 sm:gap-4 text-[#111622]"
    >
      {/* Reddit/Quora-Style Vertical Vote Rail */}
      <div
        onClick={e => e.stopPropagation()}
        className="flex flex-col items-center justify-start gap-0.5 py-2 px-1.5 rounded-2xl bg-[#F9F8F5] dark:bg-white/5 border border-[#E7E4DC] dark:border-white/10 shrink-0 self-start"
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
      {/* Pinned Indicator if present */}
      {isPinned && (
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#9D731B] bg-[#FBF5E4] px-2.5 py-0.5 rounded-full border border-[#E8D5A3] w-fit">
          <Pin className="w-3 h-3 fill-[#B88924] text-[#B88924]" />
          <span>Pinned Intelligence Briefing</span>
        </div>
      )}

      {/* Top Metadata Row: Category Badge, Author, Timestamp, Bookmark */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={getSafeAvatar(post.attachments?.[0]?.url ? undefined : undefined) || DEFAULT_AVATAR}
            alt={post.authorName || 'User'}
            className="w-8 h-8 rounded-full object-cover bg-[#F9F8F5] border border-[#E7E4DC] shrink-0"
            onError={e => {
              (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
            }}
          />

          <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C6473]">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                isQuestion
                  ? 'bg-[#FBF5E4] text-[#9D731B] border-[#E8D5A3]'
                  : 'bg-[#F9F8F5] text-[#111622] border-[#E7E4DC]'
              }`}
            >
              {isQuestion ? <HelpCircle className="w-3 h-3 text-[#B88924]" /> : <Building className="w-3 h-3 text-[#B88924]" />}
              {isQuestion ? 'Property Q&A' : (post.topic || 'Property Discussion')}
            </span>

            {post.communityName && (
              <span className="font-semibold text-[#111622] hover:text-[#B88924] transition-colors truncate max-w-[160px]">
                {post.communityName}
              </span>
            )}

            <span className="text-[#E7E4DC]">•</span>

            <span className="font-semibold text-[#111622] truncate">
              {post.authorName || 'Community Member'}
            </span>

            {(post.authorRole === 'DEVELOPER' || post.authorRole === 'SUPER_ADMIN' || post.authorRole === 'RERA_AGENT') && (
              <span className="inline-flex items-center text-[#B88924]" title="Verified Professional">
                <ShieldCheck className="w-3.5 h-3.5 fill-[#FBF5E4]" />
              </span>
            )}

            <span className="text-[#E7E4DC]">•</span>

            <span className="text-[11px] font-mono text-[#5C6473] flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3" />
              {formatRelativeTime(post.createdAt || (post as any).created_at)}
            </span>
          </div>
        </div>

        {/* Bookmark + More Options */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              if (onBookmark) onBookmark(post.id);
            }}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isBookmarked
                ? 'text-[#B88924] bg-[#FBF5E4] border border-[#E8D5A3]'
                : 'text-[#5C6473] hover:text-[#111622] hover:bg-[#F9F8F5]'
            }`}
            title={isBookmarked ? 'Saved to Bookmarks' : 'Bookmark discussion'}
            aria-label="Bookmark"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setMenuOpen(!menuOpen);
              }}
              className="p-1.5 text-[#5C6473] hover:text-[#111622] hover:bg-[#F9F8F5] rounded-xl transition-colors cursor-pointer"
              aria-label="More options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

          {menuOpen && (
            <div
              onClick={e => e.stopPropagation()}
              className="absolute right-0 top-7 z-20 w-44 bg-white border border-slate-200 rounded-xl shadow-xl py-1 text-xs text-slate-700 animate-in fade-in"
            >
              <button
                type="button"
                onClick={e => {
                  handleShare(e);
                  setMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Share Link</span>
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  if (onBookmark) onBookmark(post.id);
                  setMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                <span>{isBookmarked ? 'Remove Bookmark' : 'Save Discussion'}</span>
              </button>
              {onReport && (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    onReport(post);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2 border-t border-slate-100 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report Post</span>
                </button>
              )}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Post Title */}
      <h3
        onClick={e => {
          e.stopPropagation();
          onOpenDetail(post.id);
        }}
        className="font-display text-[18px] sm:text-[20px] font-extrabold text-[#111622] group-hover:text-[#B88924] tracking-[-0.015em] leading-[1.35] cursor-pointer transition-colors"
      >
        {post.title}
      </h3>

      {/* Post Body Description Preview */}
      {post.content && (
        <p className="text-[13.5px] text-[#5C6473] line-clamp-3 leading-[1.6] whitespace-pre-line font-normal cursor-pointer">
          {post.content}
        </p>
      )}

      {/* Inline Verified Advisor Preview Box */}
      {topAdvisorReply && (
        <div className="rounded-2xl bg-[#FBF5E4]/65 border border-[#E8D5A3]/80 px-3.5 py-2.5 flex items-start gap-2.5">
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

      {/* Attached Media: YouTube Video / Vimeo / Direct Video / Image */}
      {(() => {
        const media = post.mediaUrl || post.thumbnailUrl;
        if (!media) return null;

        // 1. YouTube Video
        const yt = parseYouTubeUrl(media);
        if (yt?.isValid && yt.embedUrl) {
          return (
            <div
              onClick={e => e.stopPropagation()}
              className="relative rounded-2xl overflow-hidden bg-black border border-slate-200 aspect-video max-h-80 mt-1 shadow-sm"
            >
              <iframe
                src={yt.embedUrl}
                title={post.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          );
        }

        // 2. Direct Video (Super Admin upload or .mp4 URL)
        const isDirectVideo = media.startsWith('data:video/') || media.endsWith('.mp4') || media.endsWith('.webm') || post.mediaType === 'VIDEO';
        if (isDirectVideo) {
          return (
            <div
              onClick={e => e.stopPropagation()}
              className="relative rounded-2xl overflow-hidden bg-black border border-slate-200 max-h-80 mt-1 shadow-sm"
            >
              <video
                src={media}
                controls
                playsInline
                poster={post.thumbnailUrl}
                className="w-full max-h-80 object-contain mx-auto"
              >
                Video playback not supported.
              </video>
            </div>
          );
        }

        // 3. Image
        return (
          <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 max-h-80 mt-1">
            <img
              src={media}
              alt={post.title}
              className="w-full h-auto max-h-80 object-cover hover:scale-[1.01] transition-transform duration-200"
              loading="lazy"
            />
          </div>
        );
      })()}

      {/* Reddit-Style External Link Card Preview */}
      {post.links && post.links.length > 0 && post.links[0]?.url && (
        <a
          href={post.links[0].url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="flex items-center justify-between gap-3 p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-2xl transition-colors group/link mt-0.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-500 group-hover/link:text-blue-600 transition-colors">
              <Link2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-bold text-slate-800 group-hover/link:text-blue-700 truncate">
                {post.links[0].title || post.title}
              </span>
              <span className="block text-[11px] text-slate-400 font-mono truncate">
                {(() => {
                  try {
                    return new URL(post.links[0].url).hostname;
                  } catch {
                    return post.links[0].url;
                  }
                })()}
              </span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover/link:text-blue-600 shrink-0" />
        </a>
      )}

      {/* Topic Tags */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {post.topic && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
            #{post.topic}
          </span>
        )}
        {isQuestion && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
            <HelpCircle className="w-3 h-3 text-amber-600" />
            Question
          </span>
        )}
        {post.propertyName && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200/60 truncate max-w-[180px]">
            {post.propertyName}
          </span>
        )}
      </div>

      {/* Bottom Reddit-Style Rounded Action Bar (No Repost Button) */}
      <div className="flex items-center justify-between pt-2.5 border-t border-white/70 text-xs text-[#5C6473]">
        <div className="flex items-center gap-2">
          {/* Unified Vote Pill: [ ⇧ Score ⇩ ] */}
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

          {/* Comment Count Pill: [ 💬 Count ] */}
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onOpenDetail(post.id);
            }}
            className="inline-flex items-center gap-1.5 h-[34px] px-3.5 bg-white/65 hover:bg-white/90 border border-white/85 backdrop-blur-md text-[#0F1523] rounded-full font-semibold transition-colors cursor-pointer shadow-2xs"
            title="Open discussion drawer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#5C6473]" />
            <span className="font-mono font-semibold tabular-nums">
              {post.commentsCount || (post as any).replies?.length || 0}
            </span>
          </button>

          {/* Follow Discussion Pill */}
          {onFollow && (
            <button
              type="button"
              onClick={handleFollowClick}
              className={`inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full font-semibold transition-colors cursor-pointer border backdrop-blur-md shadow-2xs ${
                isFollowing
                  ? 'liquid-gold-pill text-[#664607]'
                  : 'bg-white/65 hover:bg-white/90 border-white/85 text-[#0F1523]'
              }`}
              title={isFollowing ? 'Unfollow discussion' : 'Follow discussion'}
            >
              {isFollowing ? (
                <BellRing className="w-3.5 h-3.5 text-[#664607]" />
              ) : (
                <BellPlus className="w-3.5 h-3.5 text-[#5C6473]" />
              )}
              <span>{isFollowing ? 'Following' : 'Follow'}</span>
            </button>
          )}

          {/* Share Pill: [ ↪ Share ] (No Repost Button) */}
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 h-[34px] px-3.5 bg-white/65 hover:bg-white/90 border border-white/85 backdrop-blur-md text-[#0F1523] rounded-full font-semibold transition-colors cursor-pointer shadow-2xs"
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

        {/* Right-aligned Answer Question → link with subtle arrow translation */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onOpenDetail(post.id);
          }}
          className="group/ans inline-flex items-center gap-1 text-xs font-display font-bold text-[#111622] hover:text-[#B88924] transition-colors cursor-pointer"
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
