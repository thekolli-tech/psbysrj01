import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Copy,
  Check,
  MapPin,
  Loader2
} from 'lucide-react';
import { useSelectedCorridor } from '../../shared/corridors';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  'Which properties or projects are listed in Property Studio?',
  'Compare Neopolis vs Financial District on Property Studio',
  'TG-RERA & HMDA legal checklist before booking',
  'Which communities and programs are available here?'
];

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose
}) => {
  const [corridor] = useSelectedCorridor();
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg: ChatItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          corridor,
          history: messages.slice(-8).map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Assistant unavailable');
      }

      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || 'No response received.'
        }
      ]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: err?.message || 'Unable to reach Property Studio AI right now. Please try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }).catch(() => {});
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E131F]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-lg bg-white dark:bg-[#0E131F] h-full shadow-2xl border-l border-slate-200 dark:border-white/10 flex flex-col overflow-hidden"
            aria-label="Property Studio AI Assistant"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#0E131F] text-white border-b border-white/10 shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#CFA13B] to-[#B4842A] text-[#0E131F] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display font-bold text-sm text-white">
                        Property Studio AI
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 border border-[#C89D3C]/40 text-[9.5px] font-mono text-[#E5C983]">
                        <MapPin className="w-2.5 h-2.5" />
                        {corridor}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Hyderabad Real Estate Advisory Intelligence
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMessages([])}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition-colors cursor-pointer"
                      title="Clear conversation"
                      aria-label="Clear conversation"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition-colors cursor-pointer"
                    aria-label="Close AI assistant"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Conversation Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-white dark:bg-[#0B0F18]">
              {messages.length === 0 ? (
                <div className="space-y-5 py-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121826] border border-slate-200 dark:border-white/10 space-y-2">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#B4842A]">
                      PROPERTY STUDIO CONCIERGE
                    </div>
                    <p className="text-xs text-[#5C6473] dark:text-slate-300 leading-relaxed">
                      Ask about verified properties, communities, programs, discussions, and Hyderabad micro-market benchmarks available inside Property Studio.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5C6473]">
                      Suggested Prompts
                    </div>
                    <div className="space-y-2">
                      {QUICK_PROMPTS.map(prompt => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => sendMessage(prompt)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#121826] hover:bg-[#FBF6EA] dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#C89D3C]/60 text-xs font-medium text-[#0E131F] dark:text-slate-100 transition-colors cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-[#0E131F] text-white'
                          : 'bg-slate-50 dark:bg-[#121826] text-[#0E131F] dark:text-slate-100 border border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mt-1.5 px-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="text-[10px] font-mono text-[#5C6473] hover:text-[#0E131F] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs font-mono text-[#5C6473]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B4842A]" />
                  <span>Searching Property Studio catalog...</span>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input Footer */}
            <form
              onSubmit={e => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3.5 bg-white dark:bg-[#0E131F] border-t border-slate-200 dark:border-white/10 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={`Ask about Hyderabad builders, projects, pricing, RERA, or real estate...`}
                maxLength={2000}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121826] border border-slate-200 dark:border-white/10 text-xs text-[#0E131F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#B4842A]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-[#0E131F] dark:bg-[#C89D3C] text-white dark:text-[#0E131F] disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-opacity"
                aria-label="Send AI prompt"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ask</span>
              </button>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
