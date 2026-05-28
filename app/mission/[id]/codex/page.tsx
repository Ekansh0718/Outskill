'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Editor from '@monaco-editor/react';
import GlowButton from '@/components/ui/GlowButton';
import {
  ArrowLeft, Copy, Download, CheckCheck, LoaderCircle,
  Code2, Monitor, Columns2, AlertCircle, FileCode2,
  Globe, RefreshCw, ExternalLink, Maximize2, Sparkles,
  Circle, Hash, Save, Terminal, Send, ArrowRight, Zap, RefreshCcw, X
} from 'lucide-react';

/* ═══════════════════════════════════
   VIEW MODE TOGGLE
   ═══════════════════════════════════ */
type ViewMode = 'split' | 'code' | 'preview';

const VIEW_OPTIONS: { mode: ViewMode; label: string; Icon: React.ElementType }[] = [
  { mode: 'split',   label: 'Split',   Icon: Columns2  },
  { mode: 'code',    label: 'Code',    Icon: Code2     },
  { mode: 'preview', label: 'Preview', Icon: Monitor   },
];

/* ═══════════════════════════════════
   BROWSER CHROME — premium preview
   ═══════════════════════════════════ */
interface BrowserChromeProps {
  url: string;
  isLoading: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onOpenNewTab?: () => void;
}

function BrowserChrome({ url, isLoading, isFullscreen = false, onToggleFullscreen, onOpenNewTab }: BrowserChromeProps) {
  return (
    <div style={{
      height: 42,
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '0 14px',
      flexShrink: 0,
      userSelect: 'none',
    }}>
      {/* Traffic lights */}
      <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
        {isFullscreen ? (
          <div
            onClick={onToggleFullscreen}
            style={{
              width: 12, height: 12, borderRadius: '50%',
              background: '#f87171', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', color: 'rgba(0,0,0,0.5)'
            }}
          >
            <X size={8} strokeWidth={3} />
          </div>
        ) : (
          ['#f87171', '#e8a838', '#22c55e'].map((c, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.7 }} />
          ))
        )}
      </div>

      {/* URL bar */}
      <div style={{
        flex: 1,
        maxWidth: 380,
        height: 26,
        borderRadius: 'var(--r-sm)',
        background: 'var(--bg-primary)',
        border: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '0 10px',
        margin: '0 auto',
      }}>
        {isLoading ? (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--text-tertiary)', display: 'flex' }}>
            <LoaderCircle size={10} strokeWidth={2} />
          </motion.div>
        ) : (
          <Globe size={10} strokeWidth={1.5} color="var(--accent)" />
        )}
        <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          {url}
        </span>
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
        <button
          onClick={onOpenNewTab}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 4, borderRadius: 4 }}
          title="Open in new tab"
        >
          <ExternalLink size={12} strokeWidth={1.5} color="var(--text-tertiary)" />
        </button>
        <button
          onClick={onToggleFullscreen}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 4, borderRadius: 4 }}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        >
          {isFullscreen ? (
            <X size={12} strokeWidth={2} color="var(--text-tertiary)" />
          ) : (
            <Maximize2 size={12} strokeWidth={1.5} color="var(--text-tertiary)" />
          )}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   EDITOR TOOLBAR — file tab
   ═══════════════════════════════════ */
interface EditorToolbarProps {
  filename: string;
  isModified: boolean;
  isStreaming: boolean;
}

function EditorToolbar({ filename, isModified, isStreaming }: EditorToolbarProps) {
  return (
    <div style={{
      height: 38,
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'stretch',
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {/* Active tab */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '0 14px',
        borderRight: '1px solid var(--border)',
        borderBottom: '2px solid var(--accent)',
        background: 'var(--bg-primary)',
        marginBottom: -1,
      }}>
        <FileCode2 size={12} strokeWidth={1.75} color="var(--agent-marketing)" />
        <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 500 }}>
          {filename}
        </span>
        {isStreaming ? (
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [1, 0.4, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', marginLeft: 4 }}
          />
        ) : isModified ? (
          <Circle size={6} strokeWidth={0} style={{ fill: '#e8a838', marginLeft: 2 }} />
        ) : null}
      </div>

      {/* Minimap preview dots */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 14px', gap: 4 }}>
        {['var(--text-tertiary)', 'var(--text-quaternary)', 'var(--text-tertiary)'].map((c, i) => (
          <div key={i} style={{ width: 3, height: 3, borderRadius: '50%', background: c, opacity: 0.4 }} />
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   STATS BAR — bottom of editor
   ═══════════════════════════════════ */
function StatusBar({ lineCount, charCount, language, statusText }: { lineCount: number; charCount: number; language: string; statusText?: string }) {
  return (
    <div style={{
      height: 24,
      background: 'var(--bg-surface)',
      borderTop: '1px solid var(--border-soft)',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '0 14px',
      flexShrink: 0,
    }}>
      {[
        `${lineCount} lines`,
        `${charCount.toLocaleString()} chars`,
        language.toUpperCase(),
        'UTF-8',
      ].map((text, i) => (
        <span key={i} style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
          {text}
        </span>
      ))}
      {statusText && (
        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent)', marginLeft: 'auto' }}>
          {statusText.toUpperCase()}
        </span>
      )}
    </div>
  );
}

/* ═══════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════ */
export default function CodexViewerPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const [loading, setLoading]       = useState(true);
  const [startupName, setStartupName] = useState('');
  const [htmlCode, setHtmlCode]     = useState('');
  const [previewCode, setPreviewCode] = useState('');
  const [copied, setCopied]         = useState(false);
  const [viewMode, setViewMode]     = useState<ViewMode>('split');
  const [errorMsg, setErrorMsg]     = useState('');
  const [previewLoading, setPreviewLoading] = useState(true);

  // Production-ready resizable and overlay states
  const [splitPercentage, setSplitPercentage] = useState(50);
  const [isResizing, setIsResizing]           = useState(false);
  const [isFullscreen, setIsFullscreen]       = useState(false);

  // Production-ready editor states
  const [isModified, setIsModified] = useState(false);
  const [isSaving, setIsSaving]     = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Real-time AI Streaming states
  const [isStreaming, setIsStreaming] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiLogs, setAiLogs]           = useState<string[]>([]);
  const [copilotExpanded, setCopilotExpanded] = useState(true);

  const logsEndRef = useRef<HTMLDivElement>(null);

  // Load persisted layout preferences on mount
  useEffect(() => {
    if (!id) return;
    try {
      const saved = localStorage.getItem(`orbiton_codex_state_${id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.viewMode) setViewMode(parsed.viewMode);
        if (parsed.copilotExpanded !== undefined) setCopilotExpanded(parsed.copilotExpanded);
        if (parsed.splitPercentage) setSplitPercentage(parsed.splitPercentage);
        if (parsed.aiLogs) setAiLogs(parsed.aiLogs);
      }
    } catch (e) {
      console.error('Failed to load codex preferences:', e);
    }
  }, [id]);

  // Persist layout preferences whenever they change
  useEffect(() => {
    if (!id) return;
    try {
      const stateToSave = {
        viewMode,
        copilotExpanded,
        splitPercentage,
        aiLogs,
      };
      localStorage.setItem(`orbiton_codex_state_${id}`, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Failed to save codex preferences:', e);
    }
  }, [id, viewMode, copilotExpanded, splitPercentage, aiLogs]);

  // Resizable handle mouse-drag triggers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const newPercentage = (moveEvent.clientX / window.innerWidth) * 100;
      if (newPercentage > 20 && newPercentage < 80) {
        setSplitPercentage(newPercentage);
      }
    };
    const handleMouseUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Scroll terminal logs to bottom automatically
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiLogs]);

  // Fetch initial content
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res  = await fetch(`/api/missions/${id}`);
        if (!res.ok) throw new Error('Failed to retrieve codex content');
        const data = await res.json();
        if (data.mission?.startup_name) setStartupName(data.mission.startup_name);
        const codexOut = (data.outputs || []).find((o: any) => o.agent_type === 'codex');
        const code = codexOut?.raw_text || '';
        
        if (!code || code.includes('Page is being generated...')) {
          // If code is empty or has placeholder, trigger live auto-generation!
          setHtmlCode('<!DOCTYPE html>\n<html>\n<head>\n  <title>Landing Page</title>\n</head>\n<body>\n  <h1>Page is being generated...</h1>\n</body>\n</html>');
          setTimeout(() => handleAIStream('generate'), 800);
        } else {
          setHtmlCode(code);
          setPreviewCode(code);
        }
      } catch (e: any) {
        setErrorMsg(e.message || 'Codex not found');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Debounce preview updates to prevent constant iframe flickering
  useEffect(() => {
    if (isStreaming) return; // Wait until streaming is finished for stable preview rendering
    const t = setTimeout(() => {
      setPreviewCode(htmlCode);
    }, 600);
    return () => clearTimeout(t);
  }, [htmlCode, isStreaming]);

  // Real-Time AI Generation Stream
  const handleAIStream = async (action: string, customText?: string) => {
    if (!id || isStreaming) return;
    setIsStreaming(true);
    setIsModified(true);
    setAiLogs([
      `> Initializing Codex Builder Swarm...`,
      `> Retrieving mission requirements for ${startupName || 'startup'}...`,
      `> Action triggered: ${action.toUpperCase()}`,
    ]);

    try {
      setAiLogs(prev => [...prev, `> [1/3] Assembling structured assets (Research, GTM tier)...`]);
      await new Promise(r => setTimeout(r, 600));

      setAiLogs(prev => [...prev, `> [2/3] Calling OpenAI API Swarm (gpt-4o)...`]);
      const res = await fetch(`/api/missions/${id}/codex/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, customPrompt: customText || '', currentHtml: htmlCode }),
      });

      if (!res.ok) throw new Error('API Swarm streaming error');
      
      setAiLogs(prev => [...prev, `> [3/3] Connection established! Streaming HTML...`]);
      setHtmlCode(''); // Flush editor to type fresh code live!

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let streamData = '';
      
      let chunkCount = 0;
      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;
        const chunk = decoder.decode(value);
        streamData += chunk;
        setHtmlCode(streamData);
        
        chunkCount++;
        if (chunkCount % 22 === 0) {
          // Progressively load preview in background every few blocks
          setPreviewCode(streamData);
          setAiLogs(prev => {
            const next = [...prev];
            if (next[next.length - 1].startsWith('> Streaming tokens:')) {
              next[next.length - 1] = `> Streaming tokens: typed ${streamData.length.toLocaleString()} characters...`;
            } else {
              next.push(`> Streaming tokens: typed ${streamData.length.toLocaleString()} characters...`);
            }
            return next;
          });
        }
      }

      setPreviewCode(streamData);
      setAiLogs(prev => [
        ...prev,
        `> Streaming complete ✓`,
        `> Syncing layout constraints...`,
        `> Running clean-up tasks...`,
        `> Codex compilation finished successfully ✓`
      ]);

      // Secure auto-saving back to Supabase
      setIsSaving(true);
      const saveRes = await fetch(`/api/missions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: streamData }),
      });
      if (!saveRes.ok) throw new Error('Failed to auto-save to database');
      setIsModified(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);

    } catch (e: any) {
      setAiLogs(prev => [...prev, `> [ERROR] ${e.message || 'Stream generation failed'}`]);
    } finally {
      setIsStreaming(false);
      setIsSaving(false);
      setCustomPrompt('');
    }
  };

  // Database Save Logic
  const handleSave = useCallback(async () => {
    if (!id || isSaving) return;
    setIsSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`/api/missions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: htmlCode }),
      });
      if (!res.ok) throw new Error('Failed to save landing page HTML');
      
      setIsModified(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (e: any) {
      alert(e.message || 'Error occurred while saving');
    } finally {
      setIsSaving(false);
    }
  }, [id, htmlCode, isSaving]);

  // Keyboard Shortcuts Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDownGlobal = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDownGlobal);
    return () => window.removeEventListener('keydown', handleKeyDownGlobal);
  }, [handleSave]);

  // New Tab Blob URL opener
  const handleOpenNewTab = () => {
    const blob = new Blob([htmlCode], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: `${startupName?.toLowerCase().replace(/\s+/g, '-') || 'startup'}-landing.html` });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filename       = `${startupName?.toLowerCase().replace(/\s+/g, '-') || 'landing'}.html`;
  const lineCount      = htmlCode.split('\n').length;
  const charCount      = htmlCode.length;

  /* ── Loading ── */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--accent)' }}>
        <LoaderCircle size={26} strokeWidth={1.5} />
      </motion.div>
      <div className="label-mono">LOADING CODEX ENGINE</div>
    </div>
  );

  /* ── Error ── */
  if (errorMsg) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <AlertCircle size={28} color="var(--status-failed)" strokeWidth={1.5} />
      <div style={{ fontSize: 13, color: 'var(--status-failed)', fontFamily: 'var(--font-mono)' }}>{errorMsg}</div>
      <GlowButton variant="secondary" size="sm" onClick={() => router.push('/')}>Return Home</GlowButton>
    </div>
  );

  return (
    <div style={{ height: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <div className="accent-bar" />

      {/* ── HEADER ── */}
      <header className="surface-glass" style={{ padding: '0 20px', position: 'sticky', top: 1, zIndex: 20, flexShrink: 0 }}>
        <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>

          {/* Left */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <GlowButton variant="ghost" size="sm" onClick={() => router.push(`/dashboard?missionId=${id}`)} icon={<ArrowLeft size={12} strokeWidth={2} />}>
              Back
            </GlowButton>
            <div style={{ width: 1, height: 18, background: 'var(--border)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 22, height: 22, borderRadius: 6,
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(34,197,94,0.2)',
              }}>
                <Sparkles size={11} strokeWidth={2.5} color="#fff" />
              </div>
              <div>
                <div className="label-mono" style={{ marginBottom: 1 }}>CODEX ENGINE</div>
                <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.015em', lineHeight: 1.2 }}>
                  {startupName ? `${startupName} · Landing Page` : 'Generated Landing Page'}
                </div>
              </div>
            </div>
          </div>

          {/* Center — view toggle */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--r-md)',
            border: '1px solid var(--border)',
            padding: 3,
            gap: 2,
          }}>
            {VIEW_OPTIONS.map(({ mode, label, Icon }) => (
              <motion.button
                key={mode}
                onClick={() => setViewMode(mode)}
                whileHover={viewMode !== mode ? { background: 'rgba(255,255,255,0.04)' } : {}}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '5px 11px', borderRadius: 6,
                  background: viewMode === mode ? 'var(--bg-elevated)' : 'transparent',
                  border: 'none',
                  color: viewMode === mode ? 'var(--text-primary)' : 'var(--text-tertiary)',
                  fontSize: 11, fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.18s',
                  fontFamily: 'var(--font-display)',
                }}
              >
                <Icon size={11} strokeWidth={viewMode === mode ? 2.5 : 1.75} />
                {label}
              </motion.button>
            ))}
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* AI Toggle Button */}
            {viewMode !== 'preview' && (
              <GlowButton
                size="sm"
                variant={copilotExpanded ? 'primary' : 'secondary'}
                onClick={() => setCopilotExpanded(!copilotExpanded)}
                icon={<Sparkles size={12} strokeWidth={2} />}
              >
                AI Copilot
              </GlowButton>
            )}

            {/* Code stats pill */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '4px 10px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-sm)',
            }}>
              <Hash size={9} strokeWidth={2} color="var(--text-tertiary)" />
              <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
                {lineCount}L · {charCount.toLocaleString()}C
              </span>
            </div>

            <GlowButton
              size="sm"
              variant="secondary"
              onClick={handleCopy}
              icon={copied ? <CheckCheck size={12} strokeWidth={2.5} /> : <Copy size={12} strokeWidth={2} />}
            >
              {copied ? 'Copied!' : 'Copy'}
            </GlowButton>

            {/* Premium Save Button */}
            <GlowButton
              size="sm"
              variant={isModified ? 'primary' : 'secondary'}
              onClick={handleSave}
              disabled={isSaving}
              icon={isSaving ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} style={{ display: 'flex' }}>
                  <LoaderCircle size={12} strokeWidth={2} />
                </motion.div>
              ) : savedSuccess ? (
                <CheckCheck size={12} strokeWidth={2.5} />
              ) : (
                <Save size={12} strokeWidth={2} />
              )}
            >
              {isSaving ? 'Saving...' : savedSuccess ? 'Saved!' : 'Save'}
            </GlowButton>

            <GlowButton
              size="sm"
              onClick={handleDownload}
              icon={<Download size={12} strokeWidth={2} />}
            >
              Download
            </GlowButton>
          </div>
        </div>
      </header>

      {/* ── EDITOR BODY ── */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        overflow: 'hidden',
        position: 'relative',
      }}>

        {/* ── LEFT COLUMN: AI COPILOT SIDE PANEL ── */}
        <div
          style={{
            display: viewMode === 'preview' ? 'none' : 'flex',
            flexDirection: 'column',
            width: copilotExpanded ? 270 : 0,
            opacity: copilotExpanded ? 1 : 0,
            pointerEvents: copilotExpanded ? 'auto' : 'none',
            height: '100%',
            background: 'rgba(20, 20, 24, 0.95)',
            borderRight: copilotExpanded ? '1px solid var(--border)' : 'none',
            overflow: 'hidden',
            backdropFilter: 'blur(12px)',
            flexShrink: 0,
            transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s',
          }}
        >
          {/* Copilot Header */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-soft)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <Sparkles size={13} strokeWidth={2.5} color="var(--accent)" />
            <span className="label-mono" style={{ letterSpacing: '0.1em' }}>AI Copilot Swarm</span>
          </div>

          {/* Copilot Body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            
            {/* 1. Log view for streaming */}
            {isStreaming || aiLogs.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-tertiary)' }}>
                  <Terminal size={10} strokeWidth={2} />
                  <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase' }}>Swarm Console</span>
                </div>
                <div style={{
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: 'var(--r-md)',
                  padding: 10,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  maxHeight: 280,
                  overflowY: 'auto',
                }}>
                  {aiLogs.map((log, idx) => (
                    <div key={idx} style={{ color: log.startsWith('> [ERROR]') ? 'var(--status-failed)' : log.includes('complete') || log.includes('finished') ? 'var(--accent)' : 'var(--text-secondary)' }}>
                      {log}
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </div>
            ) : (
              <div style={{
                padding: 10,
                borderRadius: 'var(--r-md)',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-soft)',
                fontSize: 11,
                lineHeight: 1.45,
                color: 'var(--text-secondary)',
              }}>
                Select an AI agent card below to automatically restyle, animate, or modernize your landing page.
              </div>
            )}

            {/* 2. Predefined actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase' }}>Quick AI Actions</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                {[
                  { action: 'improve', label: 'Improve Design', desc: 'SaaS dropshadows, glassmorphism, glows', Icon: Sparkles },
                  { action: 'modernize', label: 'Modernize UI', desc: 'Minimalist Apple padding, sleek layout grids', Icon: Zap },
                  { action: 'animations', label: 'Add Animations', desc: 'Tailwind CSS keyframe entrance reveals', Icon: RefreshCcw },
                  { action: 'darkmode', label: 'Generate Dark Theme', desc: 'Warm slate-graphite theme layout skin', Icon: Circle },
                  { action: 'mobile', label: 'Optimize Mobile', desc: 'Breakpoints spacing and row scaling', Icon: Monitor },
                  { action: 'regenerate_hero', label: 'Redesign Hero', desc: 'High-converting headline & CTAs redesign', Icon: Code2 }
                ].map((btn) => (
                  <button
                    key={btn.action}
                    disabled={isStreaming}
                    onClick={() => handleAIStream(btn.action)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 'var(--r-md)',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border)',
                      cursor: isStreaming ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div style={{
                      width: 20, height: 20, borderRadius: 4,
                      background: 'rgba(255,255,255,0.03)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--text-secondary)',
                      flexShrink: 0
                    }}>
                      <btn.Icon size={10} strokeWidth={2.5} />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>{btn.label}</div>
                      <div style={{ fontSize: 9, color: 'var(--text-tertiary)', marginTop: 1 }}>{btn.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* ── CENTER: MONACO CODE EDITOR (ZERO-MOUNT VISIBILITY) ── */}
        <div
          style={{
            display: viewMode === 'preview' ? 'none' : 'flex',
            flexDirection: 'column',
            width: viewMode === 'preview' ? 0 : viewMode === 'code' ? `calc(100% - ${copilotExpanded ? '270px' : '0px'})` : `calc(${splitPercentage}% - ${copilotExpanded ? '135px' : '0px'})`,
            minWidth: 0,
            flexShrink: 1,
            opacity: viewMode === 'preview' ? 0 : 1,
            pointerEvents: viewMode === 'preview' ? 'none' : 'auto',
            height: '100%',
            background: '#1e1e1e', // Monaco default dark background
            overflow: 'hidden',
            transition: isResizing ? 'none' : 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s',
          }}
        >
          <EditorToolbar filename={filename} isModified={isModified} isStreaming={isStreaming} />

          {/* Monaco Editor Container */}
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <Editor
              height="100%"
              defaultLanguage="html"
              value={htmlCode}
              onChange={(val) => {
                setHtmlCode(val || '');
                setIsModified(true);
              }}
              theme="vs-dark"
              options={{
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                fontSize: 13,
                lineHeight: 22,
                minimap: { enabled: true },
                wordWrap: 'on',
                automaticLayout: true,
                padding: { top: 16, bottom: 16 },
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                smoothScrolling: true,
                readOnly: isStreaming, // Disable user edits while streaming live
              }}
            />
          </div>

          <StatusBar lineCount={lineCount} charCount={charCount} language="html" statusText={isStreaming ? 'ai streaming' : isSaving ? 'saving' : savedSuccess ? 'saved' : 'synced'} />
        </div>

        {/* ── DRAGGABLE DIVIDER RESIZE HANDLE ── */}
        {viewMode === 'split' && (
          <div
            onMouseDown={handleMouseDown}
            style={{
              width: 4,
              background: 'transparent',
              borderLeft: '1px solid var(--border)',
              cursor: 'col-resize',
              zIndex: 50,
              position: 'relative',
              height: '100%',
              transition: 'border-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderLeft = '2px solid var(--accent)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderLeft = '1px solid var(--border)')}
          />
        )}

        {/* ── RIGHT: LIVE HTML PREVIEW (ZERO-MOUNT VISIBILITY) ── */}
        <div
          style={{
            display: viewMode === 'code' ? 'none' : 'flex',
            flexDirection: 'column',
            width: viewMode === 'code' ? 0 : viewMode === 'preview' ? '100%' : `calc(${100 - splitPercentage}% - ${copilotExpanded ? '135px' : '0px'})`,
            minWidth: 0,
            flexShrink: 1,
            opacity: viewMode === 'code' ? 0 : 1,
            pointerEvents: viewMode === 'code' ? 'none' : 'auto',
            height: '100%',
            background: '#f5f5f5',
            position: 'relative',
            overflow: 'hidden',
            transition: isResizing ? 'none' : 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s',
          }}
        >
          <BrowserChrome
            url={`orbiton://preview/${startupName?.toLowerCase().replace(/\s+/g, '-') || 'startup'}.html`}
            isLoading={previewLoading}
            onToggleFullscreen={() => setIsFullscreen(true)}
            onOpenNewTab={handleOpenNewTab}
          />

          {/* Iframe content viewport */}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <AnimatePresence>
              {previewLoading && (
                <div style={{
                  position: 'absolute', inset: 0, zIndex: 5,
                  background: '#f5f5f5',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
                }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                    <RefreshCw size={20} strokeWidth={1.5} color="#888" />
                  </motion.div>
                  <span style={{ fontSize: 12, color: '#888', fontFamily: 'var(--font-mono)' }}>Loading preview...</span>
                </div>
              )}
            </AnimatePresence>

            <iframe
              srcDoc={previewCode}
              title="Codex Live Preview"
              onLoad={() => setPreviewLoading(false)}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block',
              }}
              sandbox="allow-scripts allow-modals allow-same-origin"
            />
          </div>
        </div>

        {viewMode !== 'preview' && (
          <div
            style={{
              position: 'absolute',
              bottom: 24,
              left: `calc(${copilotExpanded ? '270px' : '0px'} + (100% - ${copilotExpanded ? '270px' : '0px'} - ${viewMode === 'code' ? '0px' : `${100 - splitPercentage}%`}) / 2)`,
              transform: 'translateX(-50%)',
              zIndex: 100,
              width: '90%',
              maxWidth: 520,
              transition: isResizing ? 'none' : 'left 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div style={{
              background: 'rgba(20, 20, 24, 0.85)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              borderRadius: 24,
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocusCapture={(e) => {
              e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.4)';
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.6), 0 0 0 3px rgba(34, 197, 94, 0.08)';
            }}
            onBlurCapture={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.5)';
            }}
            >
              <Sparkles size={16} strokeWidth={2.5} color="var(--accent)" style={{ flexShrink: 0 }} />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (customPrompt.trim()) handleAIStream('custom', customPrompt.trim());
                }}
                style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 10 }}
              >
                <input
                  type="text"
                  disabled={isStreaming}
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Ask AI Copilot to refactor or change anything..."
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    fontSize: 12,
                    color: 'var(--text-primary)',
                    padding: '8px 0',
                    fontFamily: 'var(--font-body)',
                  }}
                />
                
                {/* Send Button */}
                <motion.button
                  type="submit"
                  disabled={isStreaming || !customPrompt.trim()}
                  whileHover={customPrompt.trim() && !isStreaming ? { scale: 1.05 } : {}}
                  whileTap={customPrompt.trim() && !isStreaming ? { scale: 0.95 } : {}}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: customPrompt.trim() && !isStreaming ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: customPrompt.trim() && !isStreaming ? '#fff' : 'var(--text-quaternary)',
                    cursor: customPrompt.trim() && !isStreaming ? 'pointer' : 'not-allowed',
                    transition: 'background-color 0.2s',
                    flexShrink: 0,
                  }}
                >
                  <Send size={11} strokeWidth={2.5} />
                </motion.button>
              </form>
            </div>
          </div>
        )}

      </main>

      {/* ── CINEMATIC FULLSCREEN PREVIEW OVERLAY ── */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'var(--bg-primary)',
              display: 'flex',
              flexDirection: 'column',
              padding: '24px',
            }}
          >
            <div className="surface-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-xl)' }}>
              <BrowserChrome
                url={`orbiton://preview/${startupName?.toLowerCase().replace(/\s+/g, '-') || 'startup'}.html`}
                isLoading={previewLoading}
                isFullscreen={true}
                onToggleFullscreen={() => setIsFullscreen(false)}
                onOpenNewTab={handleOpenNewTab}
              />
              <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                <iframe
                  srcDoc={previewCode}
                  title="Codex Immersive Fullscreen Preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    display: 'block',
                  }}
                  sandbox="allow-scripts allow-modals allow-same-origin"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
