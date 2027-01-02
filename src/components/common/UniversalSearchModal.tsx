import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { ViewType } from '../../types';
import {
  DEFAULT_REVIEW_ENTITIES,
  BRAND_FOUNDATION_ENTRIES,
  matchesSearchQuery
} from '../../shared/searchCatalog';
import {
  HYDERABAD_REAL_ESTATE_COMPANIES,
  HYDERABAD_REAL_ESTATE_PROJECTS,
  type HyderabadCompanyRecord
} from '../../shared/hyderabadRealEstateDb';
import {
  Search,
  X,
  Building2,
  Users,
  TrendingUp,
  Radio,
  FileText,
  Compass,
  ArrowRight,
  Sparkles,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  MapPin
} from 'lucide-react';

interface UniversalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLoginModal?: () => void;
  onOpenSupport?: () => void;
}

type SearchCategory = 'ALL' | 'COMPANIES' | 'PROPERTIES' | 'COMMUNITIES' | 'TRENDS' | 'MEDIA' | 'PAGES';

interface SearchResultItem {
  id: string;
  category: 'COMPANIES' | 'PROPERTIES' | 'COMMUNITIES' | 'TRENDS' | 'MEDIA' | 'PAGES';
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  icon: React.ReactNode;
  imageUrl?: string;
  onSelect: () => void;
}

const STATIC_MARKET_TRENDS = [
  {
    id: 'trend-neopolis',
    name: 'Neopolis, Kokapet',
    metric: '₹11,800 /sq.ft',
    growth: '+22.4% (1Y)',
    description: 'Western corridor premium high-rise hub with fast capital appreciation'
  },
  {
    id: 'trend-financial-district',
    name: 'Financial District & Nanakramguda',
    metric: '₹10,400 /sq.ft',
    growth: '+16.8% (1Y)',
    description: 'Commercial IT anchor micro-market with robust rental yield'
  },
  {
    id: 'trend-tellapur',
    name: 'Tellapur & Kollur',
    metric: '₹7,850 /sq.ft',
    growth: '+19.5% (1Y)',
    description: 'Gated villa and luxury high-rise expansion belt along ORR Exit 2'
  },
  {
    id: 'trend-kokapet-core',
    name: 'Kokapet Core',
    metric: '₹9,650 /sq.ft',
    growth: '+18.2% (1Y)',
    description: 'Established luxury residential corridor adjacent to Gandipet lake'
  }
];

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({
  isOpen,
  onClose,
  onOpenLoginModal,
  onOpenSupport
}) => {
  const {
    properties,
    communities,
    communityPosts,
    mediaItems,
    setActiveView,
    isLoggedIn
  } = useApp();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('ALL');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedCompany, setSelectedCompany] = useState<HyderabadCompanyRecord | null>(null);
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(null);
  const [remoteResults, setRemoteResults] = useState<{
    properties: any[];
    communities: any[];
    posts: any[];
    professionals: any[];
  }>({ properties: [], communities: [], posts: [], professionals: [] });
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const poppedBySystemRef = useRef(false);

  // Debounced live backend search for exact & partial case-insensitive DB matching
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRemoteResults({ properties: [], communities: [], posts: [], professionals: [] });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data && typeof data === 'object') {
            setRemoteResults({
              properties: Array.isArray(data.properties) ? data.properties : [],
              communities: Array.isArray(data.communities) ? data.communities : [],
              posts: Array.isArray(data.posts) ? data.posts : [],
              professionals: Array.isArray(data.professionals) ? data.professionals : []
            });
          }
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, query]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setSelectedCompany(null);
      setHighlightedProjectId(null);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // System Navigation Compatibility: Browser & Mobile Android Back button support
  useEffect(() => {
    if (!isOpen) {
      poppedBySystemRef.current = false;
      return;
    }

    try {
      const originalState = window.history.state || {};
      window.history.pushState({ ...originalState, ps_search_modal: true }, '');
    } catch {}

    const handlePopState = () => {
      poppedBySystemRef.current = true;
      onClose();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (!poppedBySystemRef.current && window.history.state?.ps_search_modal) {
        try {
          window.history.back();
        } catch {}
      }
    };
  }, [isOpen, onClose]);

  // Static Platform Pages
  const platformPages = useMemo(() => [
    {
      id: 'page-overview',
      title: 'Overview & Institutional Foundation',
      subtitle: 'The five-pillar PropTech ecosystem & brand architecture',
      view: 'HOME' as ViewType,
      badge: 'Foundation'
    },
    {
      id: 'page-media',
      title: 'Media & Broadcast Network',
      subtitle: 'Studio-grade property video podcasts & audio briefings',
      view: 'MEDIA' as ViewType,
      badge: 'Broadcast'
    },
    {
      id: 'page-trends',
      title: 'Market Trends & Price Index',
      subtitle: 'Verified micro-market capital appreciation rates & yields',
      view: 'MARKET_INSIGHTS' as ViewType,
      badge: 'Intelligence'
    },
    {
      id: 'page-reviews',
      title: 'Review & Rating Intelligence',
      subtitle: 'Verified buyer audits, title checks & developer scoring',
      view: 'REVIEW_RATING' as ViewType,
      badge: 'Audits'
    },
    {
      id: 'page-community',
      title: 'Community Q&A & Corridor Hubs',
      subtitle: 'Peer discussions, expert AMAs, Vaastu, and slab casting',
      view: 'COMMUNITY' as ViewType,
      badge: 'Discussions'
    },
    {
      id: 'page-requirements',
      title: 'Property Requirement Matching',
      subtitle: 'Submit institutional, residential, or land parcel mandates',
      view: 'REQUIREMENT' as ViewType,
      badge: 'Mandates'
    },
    {
      id: 'page-leads',
      title: 'Buyer Leads Marketplace',
      subtitle: 'Verified high-intent home seeker enquiries for developers & agents',
      view: 'LEADS_MARKET' as ViewType,
      badge: 'Network'
    },
    {
      id: 'page-contact',
      title: 'Contact & Connect Secretariat',
      subtitle: 'Direct secretariat line, enquiry submission, PMO application',
      view: 'CONTACT' as ViewType,
      badge: 'Support'
    }
  ], []);

  // Compute live search results across all domains
  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const items: SearchResultItem[] = [];
    const seenTitles = new Set<string>();
    const pushUnique = (item: SearchResultItem) => {
      const key = `${item.category}:${item.title.trim().toLowerCase()}`;
      if (seenTitles.has(key)) return;
      seenTitles.add(key);
      items.push(item);
    };

    // 0. Hyderabad Real Estate Companies (Developer & Advisory Database)
    if (activeCategory === 'ALL' || activeCategory === 'COMPANIES') {
      const matchedCompanies = HYDERABAD_REAL_ESTATE_COMPANIES.filter(c =>
        matchesSearchQuery(
          q,
          c.name,
          c.shortName,
          c.headquarters,
          c.category,
          c.overview,
          ...c.corridors,
          ...c.projects.map(p => p.name)
        )
      );

      matchedCompanies.slice(0, activeCategory === 'ALL' ? 6 : 60).forEach(company => {
        pushUnique({
          id: `hyderabad-company-${company.id}`,
          category: 'COMPANIES',
          title: company.name,
          subtitle: `${company.headquarters} · Est. ${company.foundedYear} · ${company.projects.length} Featured Project${company.projects.length === 1 ? '' : 's'}`,
          badge: `${company.projects.length} Projects`,
          badgeColor: 'bg-[#FBF5E4] text-[#9D731B] border-[#E8D5A3]',
          icon: <Building2 className="w-4 h-4 text-[#B49029]" />,
          onSelect: () => {
            setSelectedCompany(company);
            setHighlightedProjectId(null);
          }
        });
      });
    }

    // 1. Properties & Hyderabad Real Estate Projects
    if (activeCategory === 'ALL' || activeCategory === 'PROPERTIES') {
      const matchedHydProjects = HYDERABAD_REAL_ESTATE_PROJECTS.filter(p =>
        matchesSearchQuery(q, p.name, p.developerName, p.corridor, p.microMarket, p.propertyType, p.configuration, p.highlights)
      );

      matchedHydProjects.slice(0, activeCategory === 'ALL' ? 6 : 60).forEach(proj => {
        const parentCompany = HYDERABAD_REAL_ESTATE_COMPANIES.find(c => c.id === proj.developerId) || null;
        pushUnique({
          id: `hyd-proj-${proj.id}`,
          category: 'PROPERTIES',
          title: proj.name,
          subtitle: `${proj.developerName} · ${proj.microMarket} · ${proj.configuration} · ${proj.status}`,
          badge: proj.propertyType,
          badgeColor: 'bg-amber-50 text-amber-900 border-amber-200',
          icon: <Building2 className="w-4 h-4 text-[#B49029]" />,
          onSelect: () => {
            if (parentCompany) {
              setSelectedCompany(parentCompany);
              setHighlightedProjectId(proj.id);
            } else {
              setActiveView('REVIEW_RATING' as ViewType);
              onClose();
            }
          }
        });
      });

      const mergedProps = [...properties, ...remoteResults.properties];
      const matchedProps = mergedProps.filter(p =>
        matchesSearchQuery(q, p.title, p.location, p.developerName, p.microMarket, p.propertyType, ...(p.tags || []))
      );

      matchedProps.slice(0, activeCategory === 'ALL' ? 4 : 12).forEach(p => {
        pushUnique({
          id: `prop-${p.id}`,
          category: 'PROPERTIES',
          title: p.title,
          subtitle: `${p.location || p.microMarket} · ${p.developerName || 'Verified Developer'} · ₹${p.pricePerSqft?.toLocaleString('en-IN') || '10,000'}/sq.ft`,
          badge: p.propertyType || 'Residential',
          badgeColor: 'bg-amber-50 text-amber-900 border-amber-200',
          imageUrl: p.heroImage,
          icon: <Building2 className="w-4 h-4 text-[#B49029]" />,
          onSelect: () => {
            setActiveView('HOME');
            onClose();
            setTimeout(() => {
              const el = document.getElementById(`property-${p.id}`) || document.getElementById('search-results-section');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
          }
        });
      });

      // Review & Rating catalog entities (e.g. Aparna Zenon, My Home Bhooja, Aparna Constructions)
      if (q) {
        DEFAULT_REVIEW_ENTITIES.filter(e => matchesSearchQuery(q, e.title, e.category)).slice(0, 5).forEach(e => {
          pushUnique({
            id: `review-entity-${e.id}`,
            category: 'PROPERTIES',
            title: e.title,
            subtitle: 'Verified Review & Rating Intelligence Profile · Audit & Community Scores',
            badge: e.category === 'STAKEHOLDERS' ? 'Developer / Stakeholder' : 'Project & Colony Audit',
            badgeColor: 'bg-amber-50 text-amber-900 border-amber-200',
            icon: <ShieldCheck className="w-4 h-4 text-[#B49029]" />,
            onSelect: () => {
              setActiveView('REVIEW_RATING' as ViewType);
              onClose();
            }
          });
        });
      }
    }

    // 2. Communities & Discussions (local + live DB)
    if (activeCategory === 'ALL' || activeCategory === 'COMMUNITIES') {
      const mergedComms = [...communities, ...remoteResults.communities];
      const matchedComms = mergedComms.filter(c =>
        matchesSearchQuery(q, c.name, c.description, c.category, c.location)
      );

      matchedComms.slice(0, activeCategory === 'ALL' ? 4 : 12).forEach(c => {
        pushUnique({
          id: `comm-${c.id}`,
          category: 'COMMUNITIES',
          title: c.name,
          subtitle: `${c.location || c.category || 'Hyderabad'} · ${c.memberCount || 0} members · ${c.visibility === 'PRIVATE' ? 'Private Circle' : 'Public Hub'}`,
          badge: 'Community Hub',
          badgeColor: 'bg-emerald-50 text-emerald-900 border-emerald-200',
          imageUrl: c.bannerImage,
          icon: <Users className="w-4 h-4 text-emerald-600" />,
          onSelect: () => {
            if (!isLoggedIn) {
              onClose();
              onOpenLoginModal?.();
              return;
            }
            setActiveView('COMMUNITY');
            onClose();
            // Store target community ID in session so CommunityForum opens it
            try {
              sessionStorage.setItem('ps_target_community_id', c.id);
            } catch {}
          }
        });
      });

      // Live DB + local community discussions & Q&A
      if (q) {
        const mergedPosts = [...(communityPosts || []), ...remoteResults.posts];
        mergedPosts
          .filter(p => matchesSearchQuery(q, p.title, p.content, p.topic, p.communityName, p.propertyName, p.authorName))
          .slice(0, 5)
          .forEach(p => {
            pushUnique({
              id: `post-${p.id}`,
              category: 'COMMUNITIES',
              title: p.title,
              subtitle: `${p.communityName || p.topic || 'Community Discussion'} · By ${p.authorName || 'Member'}`,
              badge: p.postType === 'QUESTION' ? 'Property Q&A' : 'Discussion',
              badgeColor: 'bg-amber-50 text-amber-900 border-amber-200',
              icon: <HelpCircle className="w-4 h-4 text-[#B49029]" />,
              onSelect: () => {
                setActiveView('COMMUNITY');
                onClose();
              }
            });
          });
      }
    }

    // 3. Market Trends
    if (activeCategory === 'ALL' || activeCategory === 'TRENDS') {
      const matchedTrends = STATIC_MARKET_TRENDS.filter(t => {
        if (!q) return true;
        return (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.metric.toLowerCase().includes(q)
        );
      });

      matchedTrends.slice(0, activeCategory === 'ALL' ? 2 : 6).forEach(t => {
        items.push({
          id: t.id,
          category: 'TRENDS',
          title: t.name,
          subtitle: `${t.metric} (${t.growth}) — ${t.description}`,
          badge: t.growth,
          badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-mono',
          icon: <TrendingUp className="w-4 h-4 text-emerald-600" />,
          onSelect: () => {
            setActiveView('MARKET_INSIGHTS');
            onClose();
          }
        });
      });
    }

    // 4. Media & Broadcast
    if (activeCategory === 'ALL' || activeCategory === 'MEDIA') {
      const matchedMedia = mediaItems.filter(m => {
        if (!q) return true;
        return (
          m.title?.toLowerCase().includes(q) ||
          m.summary?.toLowerCase().includes(q) ||
          m.host?.toLowerCase().includes(q) ||
          m.category?.toLowerCase().includes(q)
        );
      });

      matchedMedia.slice(0, activeCategory === 'ALL' ? 2 : 6).forEach(m => {
        items.push({
          id: `media-${m.id}`,
          category: 'MEDIA',
          title: m.title,
          subtitle: `${m.duration || 'Studio Briefing'} · Host: ${m.host || 'Swamy Reddy Javidi'} · ${m.views?.toLocaleString('en-IN') || '1,200'} views`,
          badge: m.type === 'PODCAST' ? 'Podcast' : 'Studio Media',
          badgeColor: 'bg-rose-50 text-rose-800 border-rose-200',
          imageUrl: m.thumbnail,
          icon: <Radio className="w-4 h-4 text-rose-600" />,
          onSelect: () => {
            setActiveView('MEDIA');
            onClose();
          }
        });
      });
    }

    // 5. Pages, Leadership & Founding Heritage (e.g. Sadguna Properties, Aparna Zenon)
    if (activeCategory === 'ALL' || activeCategory === 'PAGES') {
      BRAND_FOUNDATION_ENTRIES.filter(entry =>
        !q ? false : matchesSearchQuery(q, entry.title, entry.subtitle, entry.keywords, entry.badge)
      ).forEach(entry => {
        pushUnique({
          id: entry.id,
          category: 'PAGES',
          title: entry.title,
          subtitle: entry.subtitle,
          badge: entry.badge,
          badgeColor: 'bg-[#FBF5E4] text-[#9D731B] border-[#E8D5A3]',
          icon: <ShieldCheck className="w-4 h-4 text-[#B49029]" />,
          onSelect: () => {
            setActiveView(entry.view);
            onClose();
          }
        });
      });

      remoteResults.professionals.forEach(u => {
        pushUnique({
          id: `prof-${u.id}`,
          category: 'PAGES',
          title: u.company ? `${u.name} — ${u.company}` : u.name,
          subtitle: `${u.profession || u.role} · ${u.townCity || 'Hyderabad'}`,
          badge: 'Verified Member',
          badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
          icon: <Users className="w-4 h-4 text-[#182A3E]" />,
          onSelect: () => {
            setActiveView('COMMUNITY');
            onClose();
          }
        });
      });

      const matchedPages = platformPages.filter(p =>
        matchesSearchQuery(q, p.title, p.subtitle, p.badge)
      );

      matchedPages.slice(0, activeCategory === 'ALL' ? 2 : 8).forEach(p => {
        pushUnique({
          id: p.id,
          category: 'PAGES',
          title: p.title,
          subtitle: p.subtitle,
          badge: p.badge,
          badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
          icon: <Compass className="w-4 h-4 text-[#182A3E]" />,
          onSelect: () => {
            setActiveView(p.view);
            onClose();
          }
        });
      });
    }

    return items;
  }, [query, activeCategory, properties, communities, communityPosts, remoteResults, mediaItems, platformPages, setActiveView, onClose, isLoggedIn, onOpenLoginModal]);

  // Keyboard navigation within results
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter') {
        if (results[selectedIndex]) {
          e.preventDefault();
          results[selectedIndex].onSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose]);

  // Keep selected item scrolled into view
  useEffect(() => {
    if (listRef.current) {
      const selectedEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement;
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 bg-[#030508]/60 backdrop-blur-sm animate-in fade-in duration-150 cursor-pointer"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl liquid-glass rounded-[24px] overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150 cursor-default"
        onClick={e => e.stopPropagation()}
      >
        {/* Universal Search Header & Input */}
        <div className="p-3.5 sm:p-4 border-b border-[#E8E4D8] bg-[#FCFBF3]/70">
          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-[#B49029] absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                if (selectedCompany) {
                  setSelectedCompany(null);
                  setHighlightedProjectId(null);
                }
              }}
              placeholder="Search Hyderabad companies, projects, communities, trends..."
              className="w-full pl-11 pr-12 py-3 text-sm sm:text-base bg-white border border-[#E8E4D8] focus:border-[#B49029] focus:ring-2 focus:ring-[#B49029]/20 rounded-xl text-[#030508] placeholder-slate-400 font-medium shadow-2xs outline-none transition-all"
            />
            {/* Single X Mark Button to Close Search (No Separate Exit Button) */}
            <div className="absolute right-3 flex items-center">
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-[#030508] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                title="Close search"
                aria-label="Close search"
              >
                <X className="w-5 h-5 text-slate-500 hover:text-[#030508] transition-colors" />
              </button>
            </div>
          </div>

          {/* Quick Domain Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-3 pb-0.5 scrollbar-none text-xs font-semibold">
            {[
              { id: 'ALL', label: 'All Results' },
              { id: 'COMPANIES', label: 'Companies' },
              { id: 'PROPERTIES', label: 'Projects' },
              { id: 'COMMUNITIES', label: 'Communities' },
              { id: 'TRENDS', label: 'Trends' },
              { id: 'MEDIA', label: 'Media' },
              { id: 'PAGES', label: 'Pages' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.id as SearchCategory);
                  setSelectedCompany(null);
                  setHighlightedProjectId(null);
                }}
                className={`px-3 py-1 rounded-lg transition-all shrink-0 cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-[#182A3E] text-white shadow-xs font-bold'
                    : 'bg-white text-slate-600 hover:text-[#030508] border border-[#E8E4D8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results List or Selected Company & Projects Intelligence Card */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1">
          {selectedCompany ? (
            <div className="p-3 sm:p-4 space-y-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedCompany(null);
                  setHighlightedProjectId(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9D731B] hover:text-[#111622] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to search results</span>
              </button>

              {/* Company Profile Header */}
              <div className="p-4 rounded-2xl bg-[#0E131F] text-white border border-[#C89D3C]/35 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#E5C983]">
                      {selectedCompany.category}
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-white mt-0.5">
                      {selectedCompany.name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-[#C89D3C]/40 text-[10.5px] font-mono text-[#E5C983]">
                    Est. {selectedCompany.foundedYear}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedCompany.overview}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#E5C983]" />
                    HQ: {selectedCompany.headquarters}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    {selectedCompany.reraTrackRecord}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedCompany.corridors.map(corridor => (
                    <span
                      key={corridor}
                      className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono text-slate-200"
                    >
                      {corridor}
                    </span>
                  ))}
                </div>
              </div>

              {/* Company Projects List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#111622]">
                    Projects in Hyderabad ({selectedCompany.projects.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('REVIEW_RATING' as ViewType);
                      onClose();
                    }}
                    className="text-[11px] font-bold text-[#9D731B] hover:underline cursor-pointer"
                  >
                    View Reviews & Audits →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {selectedCompany.projects.map(project => {
                    const isHighlighted = highlightedProjectId === project.id;
                    return (
                      <div
                        key={project.id}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          isHighlighted
                            ? 'bg-[#FBF5E4] border-[#B88924] shadow-xs'
                            : 'bg-white border-[#E7E4DC] hover:border-[#B88924]/60'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="font-display text-sm font-bold text-[#111622]">
                              {project.name}
                            </div>
                            <div className="text-[11px] text-[#5C6473] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                              <span>{project.microMarket}</span>
                              <span>•</span>
                              <span>{project.propertyType}</span>
                              <span>•</span>
                              <span className="font-mono font-semibold text-[#111622]">{project.configuration}</span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                            {project.status}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-600 mt-1.5 leading-relaxed">
                          {project.highlights}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.dispatchEvent(new CustomEvent('ps:open-ai'));
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#0E131F] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E5C983]" />
                  <span>Ask AI About {selectedCompany.shortName}</span>
                </button>
              </div>
            </div>
          ) : results.length > 0 ? (
            results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  data-index={index}
                  onClick={item.onSelect}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#FCFBF3] border-[#CEC8A2] shadow-xs'
                      : 'border-transparent hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        item.icon
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-[#030508] truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border shrink-0 ${item.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-bold text-[#B49029] hidden sm:inline opacity-0 group-hover:opacity-100 transition-opacity">
                      Jump →
                    </span>
                    <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-[#B49029] translate-x-0.5' : 'text-slate-300'}`} />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center space-y-2">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-700">No results found for "{query}"</div>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Try searching for corridor keywords like "Kokapet", "Neopolis", "Aparna", "Media", or "Trends".
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer with Shortcuts & Live Telemetry */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-[#E8E4D8] flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono">↑↓</kbd>
              <span>navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono">↵</kbd>
              <span>select</span>
            </span>
          </div>

          <div className="flex items-center gap-1 text-[#B49029] font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Universal PropTech Search</span>
          </div>
        </div>
      </div>
    </div>
  );
};
