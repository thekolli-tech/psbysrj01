import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck } from 'lucide-react';
import { DiscussionDetailView } from '../community/DiscussionDetailView';
import { CommunityPost, User } from '../../types';

interface ThreadDrawerProps {
  postId: string | null;
  onClose: () => void;
  currentUser: User;
  isLoggedIn: boolean;
  onOpenLoginModal?: () => void;
  onOpenUserProfile?: (userId?: string) => void;
  allPosts: CommunityPost[];
  showToast: (msg: string) => void;
  refreshPosts: () => Promise<void>;
  repostDiscussion: (postId: string, note?: string) => Promise<{ success: boolean; reposted?: boolean; count?: number }>;
}

export const ThreadDrawer: React.FC<ThreadDrawerProps> = ({
  postId,
  onClose,
  currentUser,
  isLoggedIn,
  onOpenLoginModal,
  onOpenUserProfile,
  allPosts,
  showToast,
  refreshPosts,
  repostDiscussion
}) => {
  useEffect(() => {
    if (!postId) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [postId, onClose]);

  const content = (
    <AnimatePresence>
      {postId && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111622]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 w-full max-w-3xl liquid-glass rounded-[24px] max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-white/65 backdrop-blur-md border-b border-white/80 shrink-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-gold-pill text-[10px] font-mono font-bold text-[#664607]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#664607]" />
                  VERIFIED INTELLIGENCE THREAD
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/70 hover:bg-white border border-white/85 text-[#5C6473] hover:text-[#0F1523] transition-colors cursor-pointer"
                aria-label="Close thread drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="ps-arch-card p-4 sm:p-6">
                <DiscussionDetailView
                  postId={postId}
                  onBack={onClose}
                  currentUser={currentUser}
                  isLoggedIn={isLoggedIn}
                  onOpenLoginModal={onOpenLoginModal}
                  onOpenUserProfile={onOpenUserProfile}
                  allPosts={allPosts}
                  showToast={showToast}
                  refreshPosts={refreshPosts}
                  repostDiscussion={repostDiscussion}
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
