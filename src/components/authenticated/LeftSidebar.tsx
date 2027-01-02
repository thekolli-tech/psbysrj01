import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole, NavItemKey } from '../../types';
import {
  Home,
  Video,
  TrendingUp,
  Star,
  MessageSquare,
  Radio,
  FileText,
  Mail,
  BookOpen,
  Award,
  Users,
  LayoutDashboard,
  Briefcase,
  Building,
  ShieldCheck,
  Terminal,
  Plus,
  ChevronDown,
  Info,
  Sparkles,
  LifeBuoy
} from 'lucide-react';
export type { NavItemKey };

type WorkspaceRoleFilter = 'ALL' | 'ADVISOR' | 'MEMBER' | 'BUYER' | 'ADMIN';

interface LeftSidebarProps {
  activeItem: NavItemKey;
  onSelectNav: (key: NavItemKey) => void;
  userRole?: UserRole;
  savedCount?: number;
  onStartCommunity?: () => void;
}

const ROLE_TOGGLES: Array<{ id: WorkspaceRoleFilter; label: string }> = [
  { id: 'ADVISOR', label: 'Advisor' },
  { id: 'MEMBER', label: 'Member' },
  { id: 'BUYER', label: 'Buyer' },
  { id: 'ADMIN', label: 'Admin' }
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeItem,
  onSelectNav,
  userRole = 'PROPERTY_SEEKER',
  onStartCommunity
}) => {
  const [workspacesExpanded, setWorkspacesExpanded] = useState(true);
  const [roleFilter, setRoleFilter] = useState<WorkspaceRoleFilter>(() => {
    if (userRole === 'SUPER_ADMIN' || userRole === 'PROPERTY_ADMIN' || userRole === 'DEVELOPER') return 'ADMIN';
    if (['RERA_AGENT', 'RERA_CONSULTANCY', 'CHANNEL_PARTNER', 'SALES_PROFESSIONAL', 'AGENT'].includes(userRole)) return 'ADVISOR';
    if (userRole === 'PROPERTY_SEEKER') return 'BUYER';
    return 'MEMBER';
  });

  const isFeedActive = (key: string) => {
    if (activeItem === key) return true;
    if (key === 'HOME' && (activeItem === 'DISCUSSIONS' || activeItem === 'SAVED_ITEMS')) return true;
    if (key === 'MEDIA' && activeItem === 'REAL_ESTATE_MEDIA') return true;
    if (key === 'MARKET_INSIGHTS' && activeItem === 'PROPERTY_INSIGHTS') return true;
    if (key === 'COMMUNITY' && activeItem === 'COMMUNITIES') return true;
    if (key === 'CONFERENCE' && activeItem === 'LIVE_SESSIONS') return true;
    return false;
  };

  const isWorkspaceActive = (key: string) => {
    if (activeItem === key) return true;
    if (key === 'ADMIN' && activeItem === 'SUPER_ADMIN_CONSOLE') return true;
    if (key === 'DEVELOPER' && activeItem === 'DEVELOPER_DASHBOARD') return true;
    if (key === 'DASHBOARD' && ['MY_PROFILE', 'MY_POSTS', 'MY_QUESTIONS', 'MY_COMMUNITIES', 'MY_ENQUIRIES'].includes(activeItem)) return true;
    if (key === 'PROFESSIONAL' && ['FIND_PROFESSIONALS', 'DEVELOPERS', 'CHANNEL_PARTNERS', 'RERA_PROFESSIONALS'].includes(activeItem)) return true;
    return false;
  };

  const feedsList = [
    { key: 'HOME' as const, label: 'Home', icon: Home },
    { key: 'MEDIA' as const, label: 'Media & Podcast', icon: Video },
    { key: 'MARKET_INSIGHTS' as const, label: 'Market Trends & Insights', icon: TrendingUp },
    { key: 'REVIEWS' as const, label: 'Review & Rating', icon: Star },
    { key: 'COMMUNITY' as const, label: 'Community Q&A', icon: MessageSquare },
    { key: 'CONFERENCE' as const, label: 'Live & Latest', icon: Radio, livePulse: true },
    { key: 'REQUIREMENT' as const, label: 'Property Requirement', icon: FileText }
  ];

  // Studio section — includes About Us, Contact & Connect, Programs, PS Testimonials, and Ask AI
  const studioList = [
    { key: 'ABOUT' as const, label: 'About Us', icon: Info },
    { key: 'CONTACT' as const, label: 'Contact & Connect', icon: Mail },
    { key: 'PROGRAMS' as const, label: 'Programs', icon: BookOpen },
    { key: 'TESTIMONIALS' as const, label: 'PS Testimonials', icon: Award }
  ];

  const allWorkspaces = [
    { key: 'LEADS_MARKET' as const, label: 'Buyer Leads', icon: Users, roles: ['ADVISOR', 'ADMIN'] as WorkspaceRoleFilter[] },
    { key: 'DASHBOARD' as const, label: 'Member Dashboard', icon: LayoutDashboard, roles: ['MEMBER', 'BUYER', 'ADVISOR', 'ADMIN'] as WorkspaceRoleFilter[] },
    { key: 'PROFESSIONAL' as const, label: 'Professional Workspace', icon: Briefcase, roles: ['ADVISOR', 'MEMBER'] as WorkspaceRoleFilter[] },
    { key: 'PROPERTY_ADMIN' as const, label: 'PMO Workspace', icon: Building, roles: ['ADMIN', 'ADVISOR'] as WorkspaceRoleFilter[] },
    { key: 'ADMIN' as const, label: 'Admin Console', icon: ShieldCheck, roles: ['ADMIN'] as WorkspaceRoleFilter[] },
    ...(userRole === 'DEVELOPER'
      ? [{ key: 'DEVELOPER' as const, label: 'Developer Diagnostics', icon: Terminal, roles: ['ADMIN', 'ADVISOR', 'MEMBER', 'BUYER'] as WorkspaceRoleFilter[] }]
      : [])
  ];

  const visibleWorkspaces =
    roleFilter === 'ALL'
      ? allWorkspaces
      : allWorkspaces.filter(w => w.roles.includes(roleFilter));

  const renderNavButton = (
    item: { key: NavItemKey; label: string; icon: React.ComponentType<{ className?: string }>; livePulse?: boolean },
    active: boolean
  ) => {
    const Icon = item.icon;
    return (
      <button
        key={item.key}
        type="button"
        onClick={() => onSelectNav(item.key)}
        className={`relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
          active ? 'text-[#664607] font-bold' : 'text-[#5C6473] hover:text-[#0F1523] hover:bg-white/50'
        }`}
      >
        {active && (
          <motion.span
            layoutId="ps-nav-active-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-xl liquid-gold-pill"
            aria-hidden="true"
          />
        )}
        <div className="relative z-10 flex items-center gap-2.5 min-w-0">
          <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#664607]' : 'text-[#5C6473]/75'}`} />
          <span className="truncate">{item.label}</span>
        </div>
        {item.livePulse && (
          <span className="relative z-10 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-50 border border-rose-200/80 text-[9px] font-mono font-bold text-rose-600 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            LIVE
          </span>
        )}
      </button>
    );
  };

  return (
    <aside className="w-60 xl:w-64 shrink-0 flex flex-col gap-4 text-xs select-none pr-3 border-r border-[#ECEAE4] dark:border-white/10">
      <div className="space-y-4 py-1">
        {/* GROUP 1: FEEDS */}
        <div>
          <div className="px-3 py-1 text-[10px] font-bold font-mono uppercase tracking-[0.16em] text-[#B4842A]">
            <span className="normal-case">ps/</span> FEEDS
          </div>
          <nav className="space-y-0.5 mt-1">
            {feedsList.map(item => renderNavButton(item, isFeedActive(item.key)))}
          </nav>
        </div>

        {/* GROUP 2: STUDIO */}
        <div className="pt-2.5 border-t border-[#E7E4DC]">
          <div className="px-3 py-1 text-[10px] font-bold font-mono uppercase tracking-[0.16em] text-[#B4842A]">
            <span className="normal-case">ps/</span> STUDIO
          </div>
          <nav className="space-y-0.5 mt-1">
            {studioList.map(item => renderNavButton(item, isFeedActive(item.key)))}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('ps:open-ai'))}
              className="relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-[#5C6473] hover:text-[#0F1523] hover:bg-white/50 transition-colors duration-150 cursor-pointer"
              title="Ask Property Studio AI"
            >
              <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 shrink-0 text-[#B4842A]" />
                <span className="truncate">Ask AI</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('ps:open-support'))}
              className="relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-[#5C6473] hover:text-[#0F1523] hover:bg-white/50 transition-colors duration-150 cursor-pointer"
              title="Property Studio Official Support Desk"
            >
              <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                <LifeBuoy className="w-4 h-4 shrink-0 text-[#B4842A]" />
                <span className="truncate">Support Desk</span>
              </div>
              <span className="relative z-10 w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            </button>
          </nav>
        </div>

        {/* GROUP 3: COLLAPSIBLE, ROLE-FILTERED WORKSPACES */}
        <div className="pt-2.5 border-t border-[#E7E4DC]">
          <button
            type="button"
            onClick={() => setWorkspacesExpanded(prev => !prev)}
            className="w-full px-3 py-1 flex items-center justify-between text-[10px] font-bold font-mono uppercase tracking-[0.16em] text-[#B4842A] hover:text-[#9D731B] cursor-pointer"
          >
            <span><span className="normal-case">ps/</span> WORKSPACES</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${workspacesExpanded ? 'rotate-0' : '-rotate-90'}`}
            />
          </button>

          <AnimatePresence initial={false}>
            {workspacesExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                {/* Role Filter Toggle */}
                <div className="grid grid-cols-4 gap-1 bg-[#F9F8F5] border border-[#E7E4DC] rounded-xl p-1 mt-1.5 mb-2">
                  {ROLE_TOGGLES.map(rt => {
                    const selected = roleFilter === rt.id;
                    return (
                      <button
                        key={rt.id}
                        type="button"
                        onClick={() => setRoleFilter(rt.id)}
                        className={`py-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#111622] text-white shadow-2xs'
                            : 'text-[#5C6473] hover:text-[#111622]'
                        }`}
                      >
                        {rt.label}
                      </button>
                    );
                  })}
                </div>

                <nav className="space-y-0.5">
                  {visibleWorkspaces.map(item => renderNavButton(item, isWorkspaceActive(item.key)))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Primary Obsidian Atelier CTA */}
      {onStartCommunity && (
        <button
          type="button"
          onClick={onStartCommunity}
          className="w-full py-3 px-4 rounded-2xl bg-[#0E131F] hover:bg-[#161F33] text-white border border-[#C89D3C]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_28px_-10px_rgba(14,19,31,0.4)] font-display font-bold flex items-center justify-center gap-2 cursor-pointer text-xs tracking-tight transition-all duration-200 hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4 text-[#E5C983]" />
          <span>Ask Question / Create Post</span>
        </button>
      )}
    </aside>
  );
};
