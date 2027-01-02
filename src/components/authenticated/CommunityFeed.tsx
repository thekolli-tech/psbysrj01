import React, { useState, useMemo } from 'react';
import { CommunityPost, CommunityHub, User } from '../../types';
import { FeedTabs, FeedTabType } from './FeedTabs';
import { FeedFilters } from './FeedFilters';
import { DiscussionCard } from './DiscussionCard';
import { QuestionCard } from './QuestionCard';
import { ComposerMode } from './PostComposer';
import { AdvisorHorizonBanner } from '../common/AdvisorHorizonBanner';
import { ThreadDrawer } from '../common/ThreadDrawer';
import { PublicUserProfileModal } from '../common/PublicUserProfileModal';
import { getSafeAvatar, DEFAULT_AVATAR } from '../../shared/avatar';
import {
  HelpCircle,
  MessageSquare,
  Sparkles,
  Building,
  Image as ImageIcon,
  Search,
  RotateCcw,
  Plus
} from 'lucide-react';

interface CommunityFeedProps {
  posts: CommunityPost[];
  communities: CommunityHub[];
  currentUser: User;
  onOpenComposer: (mode: ComposerMode) => void;
  onUpvotePost?: (postId: string) => void;
  onBookmarkPost?: (postId: string) => void;
  onSharePost?: (post: CommunityPost) => void;
  onReportPost?: (post: CommunityPost) => void;
  refreshPosts: () => Promise<void>;
  showToast: (msg: string) => void;
  repostDiscussion: (postId: string, note?: string) => Promise<{ success: boolean; reposted?: boolean; count?: number }>;
  bookmarkedPostIds?: Set<string>;
  searchQuery?: string;
  initialTopicFilter?: string;
}

export const BASELINE_COMMUNITY_POSTS: CommunityPost[] = [];

export const CommunityFeed: React.FC<CommunityFeedProps> = ({
  posts,
  communities,
  currentUser,
  onOpenComposer,
  onUpvotePost,
  onBookmarkPost,
  onSharePost,
  onReportPost,
  refreshPosts,
  showToast,
  repostDiscussion,
  bookmarkedPostIds = new Set(),
  searchQuery = '',
  initialTopicFilter = 'ALL'
}) => {
  const [activeTab, setActiveTab] = useState<FeedTabType>('FOR_YOU');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialTopicFilter);
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<string | null>(null);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  const handleVotePost = async (postId: string, nextVote: 1 | -1 | 0) => {
    const response = await fetch(`/api/community/posts/${postId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vote: nextVote })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      showToast(data.error || 'Could not save vote.');
      throw new Error(data.error || 'Could not save vote.');
    }
    return data;
  };

  const handleFollowAuthor = async (authorId: string, authorName?: string) => {
    const response = await fetch(`/api/users/${encodeURIComponent(authorId)}/follow`, {
      method: 'POST'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      showToast(data.error || 'Could not update profile follow status.');
      throw new Error(data.error || 'Could not update profile follow status.');
    }
    showToast(data.following ? `Following ${authorName || 'profile'}.` : `Unfollowed ${authorName || 'profile'}.`);
    return data;
  };

  // Filter & sort logic
  const filteredPosts = useMemo(() => {
    const combined = [...(posts || [])];

    let result = combined.filter(p => {
      // Must not be deleted or rejected
      if (p.status === 'DELETED' || p.status === 'REJECTED') return false;
      return true;
    });

    // 1. Category Filter
    if (selectedCategory && selectedCategory !== 'ALL') {
      const lowerCat = selectedCategory.toLowerCase();
      result = result.filter(p => {
        const topic = (p.topic || '').toLowerCase();
        const title = (p.title || '').toLowerCase();
        const content = (p.content || '').toLowerCase();
        return topic.includes(lowerCat) || title.includes(lowerCat) || content.includes(lowerCat);
      });
    }

    // 2. Global / Local Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p => {
        const title = (p.title || '').toLowerCase();
        const content = (p.content || '').toLowerCase();
        const author = (p.authorName || '').toLowerCase();
        const comm = (p.communityName || '').toLowerCase();
        const topic = (p.topic || '').toLowerCase();
        return (
          title.includes(q) ||
          content.includes(q) ||
          author.includes(q) ||
          comm.includes(q) ||
          topic.includes(q)
        );
      });
    }

    // 3. Feed Tab Filter & Sorting
    if (activeTab === 'FOR_YOU') {
      // Prioritize user's saved interests if present
      if (currentUser.interests && currentUser.interests.length > 0) {
        const interestSet = new Set(currentUser.interests.map(i => i.toLowerCase()));
        result.sort((a, b) => {
          const aMatch = interestSet.has((a.topic || '').toLowerCase()) ? 1 : 0;
          const bMatch = interestSet.has((b.topic || '').toLowerCase()) ? 1 : 0;
          if (aMatch !== bMatch) return bMatch - aMatch;
          return (b.upvotes || 0) - (a.upvotes || 0);
        });
      } else {
        // Default For You is balanced engagement
        result.sort((a, b) => (b.upvotes || 0) * 1.5 + (b.commentsCount || 0) - ((a.upvotes || 0) * 1.5 + (a.commentsCount || 0)));
      }
    } else if (activeTab === 'FOLLOWING') {
      // Posts where following is true, or by author
      const followingList = result.filter(p => p.following || p.authorId === currentUser.id);
      if (followingList.length > 0) {
        result = followingList;
      }
    } else if (activeTab === 'LATEST') {
      result.sort((a, b) => {
        const timeA = new Date(a.createdAt || (a as any).created_at || 0).getTime();
        const timeB = new Date(b.createdAt || (b as any).created_at || 0).getTime();
        return timeB - timeA;
      });
    } else if (activeTab === 'TRENDING') {
      result.sort((a, b) => {
        const scoreA = (a.upvotes || 0) * 2 + (a.commentsCount || 0);
        const scoreB = (b.upvotes || 0) * 2 + (b.commentsCount || 0);
        return scoreB - scoreA;
      });
    }

    return result;
  }, [posts, activeTab, selectedCategory, searchQuery, currentUser]);

  return (
    <div className="flex-1 flex flex-col gap-4 w-full">
      <AdvisorHorizonBanner
        onRequestReraCheck={(corridor) => {
          showToast(`Opening RERA Check composer for ${corridor}...`);
          onOpenComposer('QUESTION');
        }}
        onOpenDesk={(corridor) => {
          showToast(`1:1 Advisory Desk ready for ${corridor}.`);
          onOpenComposer('QUESTION');
        }}
      />

      {/* 1. Unified Editorial Feed & Filter Strip */}
      <div className="ps-arch-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pr-3 border-b border-[#0E131F]/[0.07] dark:border-white/10">
          <FeedTabs
            activeTab={activeTab}
            onTabChange={tab => setActiveTab(tab)}
          />

          <div className="flex items-center gap-1.5 py-1.5">
            <button
              type="button"
              onClick={() => onOpenComposer('QUESTION')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E131F] hover:bg-[#171F33] text-white text-[11.5px] font-bold transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#E5C983]" />
              <span>Ask Question</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenComposer('DISCUSSION')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-[#0E131F] dark:text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#B4842A]" />
              <span>Post</span>
            </button>
          </div>
        </div>

        {/* 2. Single-Row Category Filter Chips */}
        <FeedFilters
          selectedCategory={selectedCategory}
          onSelectCategory={cat => setSelectedCategory(cat)}
        />
      </div>

      {/* 4. Active Filter Notice (if filtered) */}
      {(selectedCategory !== 'ALL' || searchQuery.trim()) && (
        <div className="flex items-center justify-between px-4 py-2 bg-amber-50/80 border border-amber-200/70 rounded-xl text-xs text-amber-900">
          <div className="flex items-center gap-1.5 font-medium truncate">
            <Search className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              Showing results for {selectedCategory !== 'ALL' && `topic: "${selectedCategory}"`}
              {selectedCategory !== 'ALL' && searchQuery.trim() && ' & '}
              {searchQuery.trim() && `keyword: "${searchQuery}"`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className="flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:text-amber-900 underline ml-2 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* 5. Dynamic Content Feed List */}
      <div className="space-y-3.5">
        {filteredPosts.length === 0 ? (
          <div className="ps-arch-card p-8 sm:p-10 text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#0E131F] border border-[#C89D3C]/40 flex items-center justify-center mx-auto text-[#E5C983] shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#B4842A] font-bold">
                INTELLIGENCE BRIEFINGS
              </div>
              <h3 className="font-display font-bold text-[#0E131F] text-base">
                Start a Hyderabad Property Briefing
              </h3>
              <p className="text-xs text-[#5C6473] max-w-md mx-auto leading-relaxed">
                No threads match this filter yet. Launch a verified discussion or select a prompt below to consult the community & principal advisor.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg mx-auto">
              {[
                'Neopolis HMDA Auction FSI & Pricing',
                'TG-RERA Title & OC Verification',
                'Financial District Rental Yield Benchmark'
              ].map(prompt => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onOpenComposer('QUESTION')}
                  className="px-3 py-1.5 rounded-full bg-slate-50 dark:bg-white/5 hover:bg-[#FBF6EA] border border-slate-200 dark:border-white/10 hover:border-[#C89D3C]/50 text-[11px] font-medium text-[#0E131F] dark:text-slate-200 transition-colors cursor-pointer"
                >
                  + {prompt}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenComposer('QUESTION')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0E131F] hover:bg-[#171F33] text-white border border-[#C89D3C]/40 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 text-[#E5C983]" />
              <span>Ask First Question</span>
            </button>
          </div>
        ) : (
          filteredPosts.map(post => {
            const isBookmarked = bookmarkedPostIds.has(post.id);
            if (post.postType === 'QUESTION') {
              return (
                <QuestionCard
                  key={post.id}
                  post={post}
                  onOpenDetail={id => setSelectedDiscussionId(id)}
                  onUpvote={onUpvotePost}
                  onVote={handleVotePost}
                  onFollowAuthor={handleFollowAuthor}
                  onOpenAuthorProfile={id => setProfileUserId(id)}
                  onBookmark={onBookmarkPost}
                  onShare={onSharePost}
                  isBookmarked={isBookmarked}
                />
              );
            }
            return (
              <DiscussionCard
                key={post.id}
                post={post}
                onOpenDetail={id => setSelectedDiscussionId(id)}
                onUpvote={onUpvotePost}
                onVote={handleVotePost}
                onFollowAuthor={handleFollowAuthor}
                onOpenAuthorProfile={id => setProfileUserId(id)}
                onBookmark={onBookmarkPost}
                onShare={onSharePost}
                onReport={onReportPost}
                isBookmarked={isBookmarked}
              />
            );
          })
        )}
      </div>
      <ThreadDrawer
        postId={selectedDiscussionId}
        onClose={() => setSelectedDiscussionId(null)}
        onOpenUserProfile={id => {
          if (id) setProfileUserId(id);
        }}
        currentUser={currentUser}
        isLoggedIn={true}
        allPosts={posts}
        showToast={showToast}
        refreshPosts={refreshPosts}
        repostDiscussion={repostDiscussion}
      />
      <PublicUserProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        isLoggedIn={Boolean(currentUser?.id && currentUser.id !== 'guest')}
        currentUserId={currentUser?.id}
        onOpenPost={id => setSelectedDiscussionId(id)}
        showToast={showToast}
      />
    </div>
  );
};
