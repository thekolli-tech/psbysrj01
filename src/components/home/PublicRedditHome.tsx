import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { DiscussionCard } from '../authenticated/DiscussionCard';
import { QuestionCard } from '../authenticated/QuestionCard';
import { LeftSidebar } from '../authenticated/LeftSidebar';
import { TopicRecommendations } from '../authenticated/TopicRecommendations';
import { SuggestedCommunities } from '../authenticated/SuggestedCommunities';
import { TrendingDiscussions } from '../authenticated/TrendingDiscussions';
import { UpcomingLiveSessions } from '../authenticated/UpcomingLiveSessions';
import { PostComposer, ComposerMode } from '../authenticated/PostComposer';
import { AdvisorHorizonBanner } from '../common/AdvisorHorizonBanner';
import { HyderabadMarketTicker } from '../common/HyderabadMarketTicker';
import { ThreadDrawer } from '../common/ThreadDrawer';
import { PublicUserProfileModal } from '../common/PublicUserProfileModal';
import { CorridorPulseCard } from '../common/CorridorPulseCard';
import {
  Flame,
  Clock,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Phone,
  Mail,
  Briefcase,
  Lock
} from 'lucide-react';

interface PublicRedditHomeProps {
  onOpenLoginModal: () => void;
  onOpenSupport?: () => void;
  initialPostId?: string | null;
  initialCategory?: string;
}

type FeedFilterTab = 'BEST' | 'LATEST' | 'TRENDING';

const CATEGORY_CHIPS = [
  'ALL',
  'Property Discussions',
  'Property Q&A',
  'Market Trends',
  'Construction Updates',
  'Legal & RERA',
  'Project Announcements',
  'Media'
];

export const PublicRedditHome: React.FC<PublicRedditHomeProps> = ({
  onOpenLoginModal,
  onOpenSupport,
  initialPostId,
  initialCategory
}) => {
  const {
    communityPosts = [],
    communities = [],
    currentUser,
    isLoggedIn,
    showToast,
    refreshPosts,
    repostDiscussion,
    createCommunityPost,
    joinCommunity,
    leaveCommunity,
    setActiveView
  } = useApp();

  const [activeSort, setActiveSort] = useState<FeedFilterTab>('BEST');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'ALL');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialPostId || null);
  const [stageMode, setStageMode] = useState<'DISCUSSIONS' | 'WORKSPACE'>('DISCUSSIONS');
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<ComposerMode>('QUESTION');
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');

  useEffect(() => {
    refreshPosts();
  }, []);

  useEffect(() => {
    if (initialPostId) {
      setSelectedPostId(initialPostId);
    }
  }, [initialPostId]);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  const handleOpenDetail = (postId: string) => {
    setSelectedPostId(postId);
    if (typeof window !== 'undefined') {
      const targetUrl = `/discussions/${postId}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({ path: targetUrl }, '', targetUrl);
      }
    }
  };

  const handleBackToFeed = () => {
    setSelectedPostId(null);
    if (typeof window !== 'undefined') {
      const targetUrl = selectedCategory === 'Property Q&A' ? '/questions' : selectedCategory === 'Property Discussions' ? '/discussions' : '/';
      window.history.pushState({ path: targetUrl }, '', targetUrl);
    }
  };

  const handleFeedNavSelect = (key: string) => {
    if (key === 'HOME') {
      setSelectedPostId(null);
      setSelectedCategory('ALL');
      if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        window.history.pushState({ path: '/' }, '', '/');
      }
      setActiveView('HOME');
      return;
    }
    setActiveView(key as any);
  };

  // Source genuine discussions directly from the authoritative database
  const availablePosts = useMemo(() => {
    return communityPosts || [];
  }, [communityPosts]);

  // Filtered & Sorted Feed
  const filteredPosts = useMemo(() => {
    let list = [...availablePosts];

    // Filter by right-sidebar topic pill
    if (selectedTopic && selectedTopic !== 'ALL') {
      const lowerTopic = selectedTopic.toLowerCase();
      list = list.filter(
        p =>
          (p.topic || '').toLowerCase().includes(lowerTopic) ||
          (p.title || '').toLowerCase().includes(lowerTopic) ||
          (p.content || '').toLowerCase().includes(lowerTopic)
      );
    }

    // Filter by category chip
    if (selectedCategory !== 'ALL') {
      if (selectedCategory === 'Property Discussions') {
        list = list.filter(p => !p.postType || p.postType === 'POST' || (p.postType as string) === 'DISCUSSION');
      } else if (selectedCategory === 'Property Q&A') {
        list = list.filter(p => p.postType === 'QUESTION');
      } else if (selectedCategory === 'Market Trends') {
        list = list.filter(p => p.topic?.toLowerCase().includes('trend') || p.topic?.toLowerCase().includes('yield') || p.title?.toLowerCase().includes('trend'));
      } else if (selectedCategory === 'Construction Updates') {
        list = list.filter(p => p.topic?.toLowerCase().includes('construction') || p.title?.toLowerCase().includes('construction'));
      } else if (selectedCategory === 'Legal & RERA') {
        list = list.filter(p => p.topic?.toLowerCase().includes('rera') || p.topic?.toLowerCase().includes('legal') || p.title?.toLowerCase().includes('rera'));
      } else if (selectedCategory === 'Project Announcements') {
        list = list.filter(p => p.topic?.toLowerCase().includes('project') || p.topic?.toLowerCase().includes('announcement') || Boolean(p.propertyId));
      } else if (selectedCategory === 'Media') {
        list = list.filter(p => p.mediaType === 'VIDEO' || p.mediaType === 'PODCAST' || Boolean(p.mediaUrl));
      }
    }

    // Sort
    if (activeSort === 'BEST') {
      list.sort((a, b) => ((b.upvotes || 0) + (b.commentsCount || 0) * 2) - ((a.upvotes || 0) + (a.commentsCount || 0) * 2));
    } else if (activeSort === 'LATEST') {
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (activeSort === 'TRENDING') {
      list.sort((a, b) => ((b.commentsCount || 0) * 3 + (b.upvotes || 0)) - ((a.commentsCount || 0) * 3 + (a.upvotes || 0)));
    }

    return list;
  }, [availablePosts, selectedCategory, activeSort]);

  // Trending discussions for right sidebar
  const trendingDiscussions = useMemo(() => {
    return [...availablePosts]
      .sort((a, b) => ((b.commentsCount || 0) * 2 + (b.upvotes || 0)) - ((a.commentsCount || 0) * 2 + (a.upvotes || 0)))
      .slice(0, 4);
  }, [availablePosts]);

  // Real communities from DB for discovery sidebar
  const activeCommunities = useMemo(() => {
    return communities.filter(c => c.status === 'APPROVED' || !c.status).slice(0, 5);
  }, [communities]);

  const handleActionRequiringAuth = (actionName: string) => {
    showToast(`Please sign in or join to ${actionName}.`);
    onOpenLoginModal();
  };

  return (
    <div className="min-h-screen bg-transparent text-[#0E131F] dark:text-slate-100 flex flex-col font-sans w-full relative z-10">
      <HyderabadMarketTicker />
      {/* MAIN 3-COLUMN ARCHITECTURAL LAYOUT */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-5">
        <div className="flex items-start justify-between gap-6 xl:gap-8 w-full">
          {/* COLUMN 1: LEFT NAVIGATION RAIL */}
          <div className="hidden lg:flex flex-col gap-4 shrink-0 sticky top-20">
            <LeftSidebar
              activeItem="HOME"
              onSelectNav={(key) => handleFeedNavSelect(key)}
              userRole={currentUser?.role}
              onStartCommunity={() => {
                if (!isLoggedIn) {
                  setComposerMode('QUESTION');
                  setComposerOpen(true);
                } else {
                  setComposerMode('QUESTION');
                  setComposerOpen(true);
                }
              }}
            />

            {/* Compact Community Access Card */}
            <div className="w-60 xl:w-64 ps-arch-card p-4 space-y-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FBF5E4] text-[#9D731B] border border-[#E8D5A3] text-[10px] font-bold font-mono">
                  <Sparkles className="w-3 h-3 text-[#B88924]" />
                  <span>COMMUNITY ACCESS</span>
                </div>
                <h3 className="text-sm font-display font-extrabold text-[#111622] leading-snug">
                  Verified Property Intelligence
                </h3>
                <p className="text-[11.5px] text-[#5C6473] leading-relaxed">
                  Audit RERA filings, track corridor pricing, and consult verified advisors.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onOpenLoginModal}
                  className="w-full py-2 px-3 ps-gold-cta rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[#111622]" />
                  <span>Continue with Phone / OTP</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenLoginModal}
                  className="w-full py-2 px-3 bg-[#F9F8F5] hover:bg-white text-[#111622] border border-[#E7E4DC] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-[#B88924]" />
                  <span>Continue with Email</span>
                </button>
              </div>
            </div>
          </div>

          {/* COLUMN 2: CENTER STAGE */}
          <section className="flex-1 min-w-0 space-y-4 w-full">
            {/* Top Stage Switcher + Real-Time Intelligence Network Status */}
            <div className="ps-arch-card p-2 sm:p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1 bg-[#F9F8F5] p-1 rounded-2xl border border-[#E7E4DC]">
                {([
                  { id: 'DISCUSSIONS', label: 'Community Discussions', icon: MessageSquare },
                  { id: 'WORKSPACE', label: 'My Workspace & Enquiries', icon: Briefcase }
                ] as const).map(tab => {
                  const Icon = tab.icon;
                  const active = stageMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStageMode(tab.id)}
                      className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-[#5C6473] hover:text-[#111622]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="ps-stage-switcher-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#111622] shadow-xs"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className={`relative z-10 w-3.5 h-3.5 ${active ? 'text-[#E8D5A3]' : 'text-[#5C6473]'}`} />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#F9F8F5] border border-[#E7E4DC] text-[11px] font-mono text-[#5C6473] shrink-0 self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-[#111622]">Real-Time Intelligence Network</span>
                <span className="text-[#E7E4DC]">•</span>
                <span>{filteredPosts.length}</span>
              </div>
            </div>

            {/* Principal Advisor Horizon Banner */}
            <AdvisorHorizonBanner
              onRequestReraCheck={(corridor) => {
                if (onOpenSupport) {
                  showToast(`Opening RERA Check desk for ${corridor}...`);
                  onOpenSupport();
                } else {
                  onOpenLoginModal();
                }
              }}
              onOpenDesk={(corridor) => {
                if (onOpenSupport) {
                  showToast(`Connecting 1:1 Advisory Desk for ${corridor}...`);
                  onOpenSupport();
                } else {
                  onOpenLoginModal();
                }
              }}
            />

            {stageMode === 'WORKSPACE' ? (
              <div className="ps-arch-card p-8 sm:p-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FBF5E4] border border-[#E8D5A3] text-[#B88924] flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="font-display text-xl font-extrabold text-[#111622]">
                    My Workspace & Enquiries
                  </h3>
                  <p className="text-[13.5px] text-[#5C6473] leading-relaxed">
                    Sign in to track your anonymous buyer enquiries, saved RERA audits, bookmarked discussions, and 1:1 advisor transcripts.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onOpenLoginModal}
                    className="px-5 py-2.5 ps-gold-cta rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Sign In to Workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageMode('DISCUSSIONS')}
                    className="px-4 py-2.5 bg-[#F9F8F5] hover:bg-white border border-[#E7E4DC] rounded-xl text-xs font-bold text-[#111622] cursor-pointer"
                  >
                    Back to Discussions
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Compact Mobile Join Banner */}
                <div className="lg:hidden ps-arch-card p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-xs font-display font-extrabold text-[#111622] truncate">
                      Join Hyderabad Property Network
                    </h4>
                    <p className="text-[11px] text-[#5C6473] truncate">
                      Ask questions & verify micro-market data
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenLoginModal}
                    className="px-3.5 py-1.5 ps-gold-cta font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                  >
                    Join / Sign In
                  </button>
                </div>

                {/* Sort & Category Filter Bar */}
                <div className="ps-arch-card p-2 sm:p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1 bg-[#F9F8F5] p-1 rounded-xl text-xs font-bold border border-[#E7E4DC]">
                    <button
                      type="button"
                      onClick={() => setActiveSort('BEST')}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeSort === 'BEST'
                          ? 'bg-[#111622] text-white shadow-xs font-bold'
                          : 'text-[#5C6473] hover:text-[#111622]'
                      }`}
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${activeSort === 'BEST' ? 'text-[#E8D5A3]' : 'text-[#5C6473]'}`} />
                      <span>Best</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSort('LATEST')}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeSort === 'LATEST'
                          ? 'bg-[#111622] text-white shadow-xs font-bold'
                          : 'text-[#5C6473] hover:text-[#111622]'
                      }`}
                    >
                      <Clock className={`w-3.5 h-3.5 ${activeSort === 'LATEST' ? 'text-[#E8D5A3]' : 'text-[#5C6473]'}`} />
                      <span>Latest</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSort('TRENDING')}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeSort === 'TRENDING'
                          ? 'bg-[#111622] text-white shadow-xs font-bold'
                          : 'text-[#5C6473] hover:text-[#111622]'
                      }`}
                    >
                      <Flame className={`w-3.5 h-3.5 ${activeSort === 'TRENDING' ? 'text-[#E8D5A3]' : 'text-[#5C6473]'}`} />
                      <span>Trending</span>
                    </button>
                  </div>

                  {/* Horizontal Category Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {CATEGORY_CHIPS.map(cat => {
                      const isSelected = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#111622] text-white shadow-xs font-bold'
                              : 'bg-[#F9F8F5] text-[#5C6473] hover:text-[#111622] border border-[#E7E4DC]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Feed Items */}
                {filteredPosts.length === 0 ? (
                  <div className="ps-arch-card p-12 text-center space-y-3">
                    <MessageSquare className="w-10 h-10 text-[#B88924] mx-auto opacity-60" />
                    <h4 className="text-base font-display font-bold text-[#111622]">
                      No discussions match this filter
                    </h4>
                    <p className="text-xs text-[#5C6473]">
                      Be the first to start a verified conversation in this corridor.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('ALL');
                        setSelectedTopic('ALL');
                      }}
                      className="px-4 py-2 ps-gold-cta rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPosts.map(post => {
                      if (post.postType === 'QUESTION') {
                        return (
                          <QuestionCard
                            key={post.id}
                            post={post}
                            onOpenDetail={handleOpenDetail}
                            onUpvote={() => handleActionRequiringAuth('upvote this question')}
                            onVote={() => handleActionRequiringAuth('vote on this question')}
                            onFollowAuthor={() => handleActionRequiringAuth('follow this profile')}
                            onOpenAuthorProfile={id => setProfileUserId(id)}
                            onBookmark={() => handleActionRequiringAuth('bookmark this question')}
                            onShare={p => showToast(`Discussion shared: ${p.title}`)}
                          />
                        );
                      }

                      return (
                        <DiscussionCard
                          key={post.id}
                          post={post}
                          onOpenDetail={handleOpenDetail}
                          onUpvote={() => handleActionRequiringAuth('upvote this discussion')}
                          onVote={() => handleActionRequiringAuth('vote on this discussion')}
                          onFollowAuthor={() => handleActionRequiringAuth('follow this profile')}
                          onOpenAuthorProfile={id => setProfileUserId(id)}
                          onBookmark={() => handleActionRequiringAuth('save this discussion')}
                          onShare={p => showToast(`Discussion shared: ${p.title}`)}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>

          {/* COLUMN 3: RIGHT INTELLIGENCE SIDEBAR */}
          <aside className="hidden xl:flex flex-col gap-4 w-[320px] 2xl:w-[360px] shrink-0 sticky top-20">
            <CorridorPulseCard />

            <TopicRecommendations
              selectedTopic={selectedTopic}
              onSelectTopic={t => setSelectedTopic(t)}
            />

            <SuggestedCommunities
              communities={communities}
              onSelectCommunity={id => setActiveView('COMMUNITY', `/communities/${id}`)}
              onJoinCommunity={joinCommunity}
              onLeaveCommunity={leaveCommunity}
              onViewAll={() => setActiveView('COMMUNITY', '/communities')}
            />

            <TrendingDiscussions
              posts={availablePosts}
              onOpenDetail={handleOpenDetail}
            />

            <UpcomingLiveSessions
              onJoinSession={() => {
                if (!isLoggedIn) onOpenLoginModal();
                else setActiveView('CONFERENCE');
              }}
            />
          </aside>
        </div>
      </main>

      {/* Slide-over Thread Drawer */}
      <ThreadDrawer
        postId={selectedPostId}
        onClose={handleBackToFeed}
        currentUser={currentUser}
        isLoggedIn={isLoggedIn}
        onOpenLoginModal={onOpenLoginModal}
        onOpenUserProfile={id => {
          if (id) setProfileUserId(id);
        }}
        allPosts={availablePosts}
        showToast={showToast}
        refreshPosts={refreshPosts}
        repostDiscussion={repostDiscussion}
      />

      {/* Reddit-style Public User Profile Modal */}
      <PublicUserProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        isLoggedIn={isLoggedIn}
        currentUserId={currentUser?.id}
        onRequireLogin={onOpenLoginModal}
        onOpenPost={handleOpenDetail}
        showToast={showToast}
      />

      {/* Ask Question / Create Post Modal */}
      <PostComposer
        isOpen={composerOpen}
        initialMode={composerMode}
        onClose={() => setComposerOpen(false)}
        communities={communities}
        currentUser={currentUser}
        onSubmitPost={async data => {
          if (!isLoggedIn) {
            onOpenLoginModal();
            return { success: false, error: 'Please sign in to publish a question or post.' };
          }
          return await createCommunityPost(data);
        }}
        onSuccess={msg => {
          showToast(msg);
          refreshPosts();
        }}
      />
    </div>
  );
};
