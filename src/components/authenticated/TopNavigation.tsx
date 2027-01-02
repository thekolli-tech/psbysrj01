import React, { useState, useRef, useEffect } from 'react';
import { User } from '../../types';
import { getSafeAvatar, DEFAULT_AVATAR } from '../../shared/avatar';
import { NotificationPanel } from './NotificationPanel';
import { UserProfileMenu } from './UserProfileMenu';
import { BrandLogo } from '../common/BrandLogo';
import { useSelectedCorridor, HYDERABAD_CORRIDORS } from '../../shared/corridors';
import {
  Search,
  Bell,
  X,
  Menu,
  Command,
  Wallet,
  MapPin,
  ChevronDown
} from 'lucide-react';

interface TopNavigationProps {
  currentUser: User;
  onOpenSearch: () => void;
  onOpenCreate: () => void;
  onOpenMessages?: () => void;
  onOpenSupport: () => void;
  onOpenWallet: () => void;
  onLogout: () => void;
  onNavigateHome: () => void;
  onNavigateWorkspace: (tab?: string) => void;
  onNavigateAbout?: () => void;
  activeView?: string;
  onNavigateAdmin?: () => void;
  onNavigateDeveloper?: () => void;
  unreadCount?: number;
  onToggleMobileMenu?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  currentUser,
  onOpenSearch,
  onOpenCreate,
  onOpenMessages,
  onOpenSupport,
  onOpenWallet,
  onLogout,
  onNavigateHome,
  onNavigateWorkspace,
  onNavigateAbout,
  activeView,
  onNavigateAdmin,
  onNavigateDeveloper,
  unreadCount = 0,
  onToggleMobileMenu
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedCorridor, setSelectedCorridor] = useSelectedCorridor();

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-3 z-40 mx-3 sm:mx-4 mt-3 mb-2 liquid-glass rounded-[24px] select-none transition-all duration-300 text-[#0F1523]">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Left: Mobile Menu Toggle + Brand Lockup */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              className="p-1.5 text-[#5C6473] hover:text-[#111622] lg:hidden rounded-xl hover:bg-[#F9F8F5] cursor-pointer"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Property Studio Home"
          >
            <BrandLogo variant="compact" size="sm" className="h-8 sm:h-9 w-auto object-contain" />
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-display font-extrabold text-sm tracking-tight text-[#111622]">
                PROPERTY STUDIO
              </span>
              <span className="text-[9px] font-mono uppercase tracking-[0.12em] text-[#B88924] font-semibold mt-0.5">
                REAL ESTATE • VISUAL STORIES • MARKET TRENDS & INSIGHTS
              </span>
            </div>
          </div>
        </div>

        {/* Center: Global Search Pill Bar (⌘ K) */}
        <div className="hidden md:flex flex-1 max-w-2xl px-2 sm:px-4">
          <div
            onClick={onOpenSearch}
            className="group relative flex items-center w-full bg-[#F9F8F5] hover:bg-white rounded-full px-4 py-2 border border-[#E7E4DC] hover:border-[#B88924] transition-all cursor-pointer shadow-[inset_0_1px_2px_rgba(17,22,34,0.03)]"
          >
            <Search className="w-4 h-4 text-[#5C6473] group-hover:text-[#B88924] transition-colors shrink-0" />
            <span className="ml-2.5 text-xs text-[#5C6473] group-hover:text-[#111622] truncate flex-1 font-medium">
              Search projects, corridors, RERA Q&A...
            </span>
            <div className="hidden sm:flex items-center gap-0.5 text-[10px] font-mono font-bold text-[#111622] bg-white px-2 py-0.5 rounded-full border border-[#E7E4DC] shadow-2xs shrink-0">
              <Command className="w-2.5 h-2.5" />
              <span>K</span>
            </div>
          </div>
        </div>

        {/* Right: Search (Mobile) | Hyderabad Micro-Market Switcher | Advisory Wallet | Notifications | Role-Switcher Avatar */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {/* Mobile Search Icon Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="md:hidden p-1.5 text-[#5C6473] hover:text-[#111622] hover:bg-[#F9F8F5] rounded-xl transition-colors cursor-pointer shrink-0"
            title="Search projects, communities, questions..."
            aria-label="Search"
          >
            <Search className="w-4 h-4 text-[#B88924]" />
          </button>

          {/* Fixed Location Pill: Hyderabad */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/65 border border-white/85 text-xs font-display font-bold text-[#0F1523] shadow-2xs shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#B88924] shrink-0" />
            <span>Hyderabad</span>
          </div>

          {/* Advisory Wallet Balance Pill: ₹ 0 + */}
          <button
            type="button"
            onClick={onOpenWallet}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#FBF5E4] hover:bg-[#F6EAD0] border border-[#E8D5A3] text-[#111622] text-xs font-bold transition-colors cursor-pointer shadow-2xs shrink-0"
            title="Advisory Wallet Balance & Top Up"
          >
            <Wallet className="w-3.5 h-3.5 text-[#B88924] shrink-0" />
            <span className="font-mono text-[11px] sm:text-xs font-semibold">
              ₹ {currentUser.walletBalance?.toLocaleString('en-IN') ?? '0'}
            </span>
            <span className="text-[10px] sm:text-[11px] font-black text-[#B88924] hidden min-[400px]:inline">+</span>
          </button>

          {/* Notifications Bell */}
          <div ref={notificationsRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="relative p-1.5 sm:p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer shrink-0"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-2 h-2 bg-[#B49029] rounded-full ring-2 ring-white" />
              )}
            </button>

            {notificationsOpen && (
              <NotificationPanel
                isOpen={notificationsOpen}
                onClose={() => setNotificationsOpen(false)}
              />
            )}
          </div>

          {/* User Profile Avatar Circle (Initial or image) */}
          <div ref={profileRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#182A3E] text-white flex items-center justify-center font-bold text-xs hover:ring-2 hover:ring-[#B49029] transition-all cursor-pointer shadow-xs overflow-hidden shrink-0"
              title={`${currentUser.name} (${currentUser.role})`}
            >
              {currentUser.avatar ? (
                <img
                  src={getSafeAvatar(currentUser.avatar)}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                  }}
                />
              ) : (
                <span>{currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}</span>
              )}
            </button>

            {profileOpen && (
              <UserProfileMenu
                isOpen={profileOpen}
                currentUser={currentUser}
                onClose={() => setProfileOpen(false)}
                onNavigateWorkspace={onNavigateWorkspace}
                onOpenWallet={onOpenWallet}
                onOpenSupport={onOpenSupport}
                onNavigateAdmin={onNavigateAdmin}
                onNavigateDeveloper={onNavigateDeveloper}
                onLogout={onLogout}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
