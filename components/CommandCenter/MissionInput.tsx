'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, ChevronRight } from 'lucide-react';
import GlowButton from '../ui/GlowButton';

interface MissionInputProps {
  onSubmit: (goal: string) => void;
  isLoading?: boolean;
}

const PLACEHOLDERS = [
  "A Stripe-like billing engine for AI SaaS apps...",
  "A developer productivity tool like Linear...",
  "A luxury portfolio builder for digital creators...",
  "An AI-powered SEO content platform...",
  "A real-time collaboration workspace for remote teams...",
];

const SUGGESTIONS = [
  "AI billing console",
  "Developer workspace",
  "Portfolio builder",
  "Analytics platform",
];

export default function MissionInput({ onSubmit, isLoading = false }: MissionInputProps) {
  const [goal, setGoal] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* ── Rotate placeholder text ── */
  useEffect(() => {
    if (isFocused || goal) return;
    const t = setInterval(() => setPlaceholderIndex(i => (i + 1) % PLACEHOLDERS.length), 3200);
    return () => clearInterval(t);
  }, [isFocused, goal]);

  /* ── Auto-resize textarea ── */
  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
  }, [goal]);

  const canSubmit = goal.trim().length >= 5 && !isLoading;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (canSubmit) onSubmit(goal.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ width: '100%', maxWidth: 660, display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <form onSubmit={handleSubmit}>
        {/* Input container */}
        <motion.div
          animate={{
            borderColor: isFocused
              ? 'rgba(16, 185, 129, 0.35)'
              : canSubmit
              ? 'rgba(16, 185, 129, 0.15)'
              : 'rgba(255,255,255,0.06)',
            boxShadow: isFocused
              ? '0 0 0 3px rgba(16,185,129,0.06), 0 12px 32px rgba(0,0,0,0.5)'
              : '0 8px 24px rgba(0,0,0,0.4)',
          }}
          transition={{ duration: 0.25 }}
          style={{
            background: 'rgba(20, 20, 22, 0.75)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 'var(--r-xl)',
            padding: '18px 22px 14px',
            position: 'relative',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Icon row */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{
              marginTop: 3,
              flexShrink: 0,
              width: 30,
              height: 30,
              borderRadius: 6,
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.25s',
              color: 'var(--text-secondary)',
            }}>
              <Sparkles size={14} strokeWidth={2} />
            </div>

            <div style={{ flex: 1, position: 'relative', minHeight: 28 }}>
              {/* Animated placeholder overlay */}
              <AnimatePresence mode="wait">
                {!goal && !isFocused && (
                  <motion.div
                    key={placeholderIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    style={{
                      position: 'absolute',
                      top: 4,
                      left: 0,
                      fontSize: 14,
                      color: 'var(--text-tertiary)',
                      pointerEvents: 'none',
                      lineHeight: 1.6,
                    }}
                  >
                    {PLACEHOLDERS[placeholderIndex]}
                  </motion.div>
                )}
              </AnimatePresence>

              <textarea
                ref={textareaRef}
                value={goal}
                onChange={e => setGoal(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                rows={1}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: 14,
                  fontFamily: 'var(--font-body)',
                  resize: 'none',
                  outline: 'none',
                  lineHeight: 1.6,
                  paddingTop: 4,
                  minHeight: 28,
                  maxHeight: 200,
                  overflow: 'hidden',
                  position: 'relative',
                  zIndex: 1,
                  caretColor: 'var(--accent)',
                }}
              />
            </div>
          </div>

          {/* Bottom action row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 10,
            paddingTop: 8,
          }}>
            <span style={{
              fontSize: 11,
              color: 'rgba(255, 255, 255, 0.35)',
              fontFamily: 'var(--font-mono)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <kbd style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 16,
                height: 16,
                borderRadius: 3,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: 10,
                color: 'rgba(255, 255, 255, 0.5)',
                fontFamily: 'sans-serif',
              }}>↵</kbd>
              to execute - Shift+↵ for new line
            </span>

            <motion.button
              type="submit"
              disabled={!canSubmit}
              whileHover={canSubmit ? { scale: 1.02, backgroundColor: '#059669' } : {}}
              whileTap={canSubmit ? { scale: 0.98 } : {}}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 18px',
                borderRadius: '9999px',
                background: canSubmit ? '#10b981' : 'rgba(255, 255, 255, 0.04)',
                border: 'none',
                color: canSubmit ? '#ffffff' : 'rgba(255, 255, 255, 0.25)',
                fontSize: 13,
                fontWeight: 600,
                cursor: canSubmit ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s, color 0.2s',
              }}
            >
              {isLoading ? (
                <span>Launching...</span>
              ) : (
                <>
                  <ArrowRight size={13} strokeWidth={2.5} style={{ opacity: canSubmit ? 1 : 0.5 }} />
                  <span>Execute Mission</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      </form>

      {/* Suggestion chips */}
      {!isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 11, color: 'rgba(255, 255, 255, 0.35)', flexShrink: 0, marginRight: 2 }}>Try:</span>
          {SUGGESTIONS.map((sug, i) => (
            <motion.button
              key={i}
              type="button"
              onClick={() => { setGoal(sug); textareaRef.current?.focus(); }}
              whileHover={{ y: -1, backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.1)' }}
              whileTap={{ scale: 0.97 }}
              style={{
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                color: 'var(--text-secondary)',
                fontSize: 11,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontFamily: 'var(--font-body)',
                transition: 'all 0.15s',
              }}
            >
              <ChevronRight size={10} strokeWidth={2.5} style={{ color: 'var(--text-tertiary)' }} />
              {sug}
            </motion.button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
