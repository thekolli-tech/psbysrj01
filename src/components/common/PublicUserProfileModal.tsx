import React, { useEffect, useState } from 'react';
import { getSafeAvatar, DEFAULT_AVATAR } from '../../shared/avatar';
import {
  X,
  ShieldCheck,
  MapPin,
  Briefcase,
  Building2,
  Award,
  MessageSquare,
  FileText,
  BellPlus,
  BellRing,
  Calendar,
  Sparkles,
  Loader2,
  Share2,
  Check
} from 'lucide-react';

interface PublicUserProfileModalProps {
  userId: string | null;
  onClose: () => void;
  isLoggedIn: boolean;
  currentUserId?: string;
  onRequireLogin?: () => void;
  onOpenPost?: (postId: string) => void;
  showToast?: (msg: string) => void;
}

type ProfileTab = 'OVERVIEW' | 'POSTS' | 'COMMENTS';

export const PublicUserProfileModal: React.FC<PublicUserProfileModalProps> = ({
  userId,
  onClose,
  isLoggedIn,
  currentUserId,
  onRequireLogin,
  onOpenPost,
  showToast
}) => {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>('OVERVIEW');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [togglingFollow, setTogglingFollow] = useState(false);
  const [copiedProfile, setCopiedProfile] = useState(false);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setActiveTab('OVERVIEW');

    fetch(`/api/users/${encodeURIComponent(userId)}/profile`)
      .then(async res => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.profile) {
          throw new Error(data.error || 'User profile could not be loaded.');
        }
        if (!cancelled) {
          setProfile(data.profile);
          setIsFollowing(Boolean(data.profile.isFollowing));
          setFollowerCount(Number(data.profile.followerCount || 0));
        }
      })
      .catch(err => {
        if (!cancelled) setError(err.message || 'User profile could not be loaded.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (!userId) return null;

  const handleToggleFollow = async () => {
    if (!profile) return;
    if (!isLoggedIn) {
      onRequireLogin?.();
      return;
    }
    if (currentUserId === profile.id) {
      showToast?.('You cannot follow your own profile.');
      return;
    }
    const prevFollowing = isFollowing;
    const prevCount = followerCount;
    setIsFollowing(!prevFollowing);
    setFollowerCount(Math.max(0, prevCount + (prevFollowing ? -1 : 1)));
    setTogglingFollow(true);

    try {
      const res = await fetch(`/api/users/${encodeURIComponent(profile.id)}/follow`, {
        method: 'POST'
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update follow status.');
      setIsFollowing(Boolean(data.following));
      if (typeof data.followerCount === 'number') setFollowerCount(data.followerCount);
      showToast?.(data.following ? `Following ${profile.name}` : `Unfollowed ${profile.name}`);
    } catch (err: any) {
      setIsFollowing(prevFollowing);
      setFollowerCount(prevCount);
      showToast?.(err.message || 'Could not update follow status.');
    } finally {
      setTogglingFollow(false);
    }
  };

  const handleShareProfile = async () => {
    if (!profile) return;
    const url = typeof window !== 'undefined' ? `${window.location.origin}/?profile=${encodeURIComponent(profile.id)}` : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: `${profile.name} — Property Studio`, url });
        return;
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedProfile(true);
      setTimeout(() => setCopiedProfile(false), 2000);
      showToast?.('Profile link copied.');
    }).catch(() => {});
  };

  const posts: any[] = Array.isArray(profile?.recentPosts) ? profile.recentPosts : [];
  const totalContributions = Number(profile?.stats?.totalPosts || 0) + Number(profile?.stats?.totalAnswers || 0);
  const studioScore = posts.reduce((acc, p) => acc + Math.max(0, Number(p.agreeCount ?? p.upvotes ?? 0) - Number(p.disagreeCount ?? 0)), 0);
  const handleSlug = profile?.name
    ? profile.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'member'
    : 'member';
  const joinedYear = profile?.createdAt ? new Date(profile.createdAt).getFullYear() : 2027;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-5 bg-[#030508]/65 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-[24px] border border-[#E7E4DC] shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Close Strip */}
        <div className="px-5 py-3 bg-[#F9F8F5] border-b border-[#E7E4DC] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#9D731B]">
            <Sparkles className="w-3.5 h-3.5 text-[#B88924]" />
            <span>PROPERTY STUDIO • MEMBER PROFILE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
            aria-label="Close profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#B88924]" />
              <span className="text-xs font-medium">Loading member profile…</span>
            </div>
          ) : error || !profile ? (
            <div className="py-14 text-center space-y-2">
              <p className="text-sm font-bold text-slate-800">{error || 'Profile not found'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT / MAIN COLUMN (Reddit Profile Header + Tabs + Feed) */}
              <div className="lg:col-span-8 space-y-5">
                {/* Profile Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#111622] border-2 border-[#E8D5A3] overflow-hidden shrink-0 flex items-center justify-center text-white font-display font-extrabold text-xl">
                      {profile.avatar ? (
                        <img
                          src={getSafeAvatar(profile.avatar)}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                          onError={e => {
                            (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
                          }}
                        />
                      ) : (
                        <span>{profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}</span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111622] truncate">
                          {profile.name}
                        </h2>
                        {profile.isVerified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF5E4] border border-[#E8D5A3] text-[10px] font-bold text-[#9D731B]">
                            <ShieldCheck className="w-3 h-3 text-[#B88924]" />
                            Verified
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#5C6473] font-mono mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>p/{handleSlug}</span>
                        <span>•</span>
                        <span className="font-semibold text-[#111622]">{followerCount} followers</span>
                        <span>•</span>
                        <span>{profile.followingCount || 0} following</span>
                      </div>
                    </div>
                  </div>

                  {/* Follow & Share Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {currentUserId !== profile.id && (
                      <button
                        type="button"
                        disabled={togglingFollow}
                        onClick={handleToggleFollow}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          isFollowing
                            ? 'bg-[#FBF5E4] text-[#664607] border border-[#E8D5A3]'
                            : 'bg-[#111622] hover:bg-[#1C2538] text-white'
                        }`}
                      >
                        {isFollowing ? (
                          <BellRing className="w-3.5 h-3.5" />
                        ) : (
                          <BellPlus className="w-3.5 h-3.5" />
                        )}
                        <span>{isFollowing ? 'Following' : 'Follow'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleShareProfile}
                      className="p-2 rounded-full bg-[#F9F8F5] hover:bg-slate-100 border border-[#E7E4DC] text-slate-700 cursor-pointer"
                      title="Share profile"
                      aria-label="Share profile"
                    >
                      {copiedProfile ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Reddit-style Tabs: Overview / Posts / Comments */}
                <div className="flex items-center gap-2 border-b border-[#E7E4DC] pb-2.5">
                  {(['OVERVIEW', 'POSTS', 'COMMENTS'] as ProfileTab[]).map(tab => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        activeTab === tab
                          ? 'bg-[#E8D5A3]/45 text-[#111622] border border-[#B88924]/40'
                          : 'text-[#5C6473] hover:bg-[#F9F8F5] hover:text-[#111622]'
                      }`}
                    >
                      {tab === 'OVERVIEW' ? 'Overview' : tab === 'POSTS' ? `Posts (${profile.stats?.totalPosts || 0})` : `Comments (${profile.stats?.totalAnswers || 0})`}
                    </button>
                  ))}
                </div>

                {/* Tab Body */}
                <div className="space-y-3">
                  {activeTab !== 'COMMENTS' && posts.length > 0 ? (
                    posts.map(post => (
                      <div
                        key={post.id}
                        onClick={() => {
                          if (onOpenPost) {
                            onClose();
                            onOpenPost(post.id);
                          }
                        }}
                        className="p-4 rounded-2xl bg-[#F9F8F5] hover:bg-[#FBF5E4]/55 border border-[#E7E4DC] hover:border-[#E8D5A3] transition-all cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center gap-2 text-[11px] text-[#5C6473]">
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#E7E4DC] font-semibold text-[#111622]">
                            {post.postType === 'QUESTION' ? 'Property Q&A' : (post.topic || 'Discussion')}
                          </span>
                          {post.communityName && <span>• {post.communityName}</span>}
                        </div>
                        <h4 className="font-display text-sm font-bold text-[#111622] leading-snug">
                          {post.title}
                        </h4>
                        {post.content && (
                          <p className="text-xs text-[#5C6473] line-clamp-2">{post.content}</p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-10 px-4 text-center rounded-2xl bg-[#F9F8F5] border border-[#E7E4DC] space-y-2">
                      <div className="w-11 h-11 rounded-full bg-[#FBF5E4] border border-[#E8D5A3] flex items-center justify-center mx-auto">
                        {activeTab === 'COMMENTS' ? (
                          <MessageSquare className="w-5 h-5 text-[#B88924]" />
                        ) : (
                          <FileText className="w-5 h-5 text-[#B88924]" />
                        )}
                      </div>
                      <h4 className="font-display text-sm font-bold text-[#111622]">
                        {activeTab === 'COMMENTS'
                          ? `${profile.stats?.totalAnswers || 0} community answers contributed`
                          : `Welcome to ${profile.name}'s profile`}
                      </h4>
                      <p className="text-xs text-[#5C6473] max-w-sm mx-auto">
                        {activeTab === 'COMMENTS'
                          ? 'Open any discussion thread to view individual replies and expert insights.'
                          : 'Check out their stats, role credentials, and topics of interest on the right.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT SIDEBAR (Reddit "ABOUT" & Achievements Card) */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="p-4 rounded-2xl bg-[#F9F8F5] border border-[#E7E4DC] space-y-4">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#5C6473]">
                    ABOUT
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="font-mono font-extrabold text-base text-[#111622]">{studioScore}</div>
                      <div className="text-[11px] text-[#5C6473]">Studio Score</div>
                    </div>
                    <div>
                      <div className="font-mono font-extrabold text-base text-[#111622]">{totalContributions}</div>
                      <div className="text-[11px] text-[#5C6473]">Contributions</div>
                    </div>
                    <div>
                      <div className="font-mono font-extrabold text-base text-[#111622]">{joinedYear}</div>
                      <div className="text-[11px] text-[#5C6473] inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Member Since
                      </div>
                    </div>
                    <div>
                      <div className="font-mono font-extrabold text-base text-[#111622]">{followerCount}</div>
                      <div className="text-[11px] text-[#5C6473]">Followers</div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E7E4DC] space-y-2 text-xs text-[#111622]">
                    {profile.profession && (
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-[#B88924] shrink-0" />
                        <span>{profile.profession}</span>
                      </div>
                    )}
                    {profile.company && (
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-[#B88924] shrink-0" />
                        <span>{profile.company}</span>
                      </div>
                    )}
                    {profile.townCity && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#B88924] shrink-0" />
                        <span>{profile.townCity}</span>
                      </div>
                    )}
                  </div>

                  {Array.isArray(profile.interests) && profile.interests.length > 0 && (
                    <div className="pt-3 border-t border-[#E7E4DC] space-y-2">
                      <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#5C6473] flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#B88924]" />
                        <span>TOPICS & FOCUS</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.interests.slice(0, 6).map((tag: string) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-white border border-[#E7E4DC] text-[10.5px] font-medium text-[#111622]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
