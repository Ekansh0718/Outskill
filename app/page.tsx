'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import MissionInput from '@/components/CommandCenter/MissionInput';
import { useWorkspace } from '@/context/WorkspaceContext';
import {
  BarChart2, Target, Megaphone, FileText, Zap,
  ArrowRight, ChevronRight, Workflow, Activity,
  Sparkles, CheckCircle2
} from 'lucide-react';

const AGENTS = [
  {
    type: 'research', label: 'Research Agent', sublabel: 'Market Intelligence',
    color: '#3b82f6', Icon: BarChart2,
    desc: 'Deep market sizing, competitor weakness mapping, and audience segmentation in seconds.',
    logs: [
      '> Scanning market signals...',
      '> Market size: $4.2B with 18% CAGR',
      '> Competitors profiled: 4 targets',
      '> Opportunity gap: identified ✓',
    ],
  },
  {
    type: 'strategy', label: 'Strategy Architect', sublabel: 'Execution Blueprint',
    color: '#8b5cf6', Icon: Target,
    desc: '3-phase execution roadmaps, pricing tiers, GTM strategies and 90-day milestone plans.',
    logs: [
      '> Building execution phases...',
      '> Phase 1: MVP validation (Weeks 1-4)',
      '> Pricing: Free / $29 / $149',
      '> GTM strategy: compiled ✓',
    ],
  },
  {
    type: 'marketing', label: 'Brand Copywriter', sublabel: 'Launch Assets',
    color: '#f59e0b', Icon: Megaphone,
    desc: 'High-converting headlines, product taglines, X/LinkedIn launch threads — ready to post.',
    logs: [
      '> Crafting brand identity...',
      '> Tagline generated: "Build faster, scale smarter"',
      '> LinkedIn post: 3 paragraphs',
      '> Hero copy: compiled ✓',
    ],
  },
  {
    type: 'docs', label: 'Product Lead', sublabel: 'Requirements Doc',
    color: '#06b6d4', Icon: FileText,
    desc: 'Comprehensive PRD with user stories, P0/P1 feature prioritization, and tech requirements.',
    logs: [
      '> Drafting product spec...',
      '> 8 MVP features prioritized',
      '> User stories: 3 profiles',
      '> Tech stack: defined ✓',
    ],
  },
  {
    type: 'codex', label: 'Codex Builder', sublabel: 'Code Generation',
    color: '#10b981', Icon: Zap,
    desc: 'Generates a complete, styled HTML landing page using all agent-produced brand assets.',
    logs: [
      '> Bootstrapping HTML layout...',
      '> Injecting brand tokens...',
      '> Tailwind styles: compiled',
      '> Landing page: ready ✓',
    ],
  },
];

const BENEFITS = [
  { icon: Activity,    label: 'Real-time streaming',  desc: 'Watch agents work live' },
  { icon: Workflow,    label: 'Autonomous pipeline',  desc: '5 agents, zero config'  },
  { icon: CheckCircle2,label: 'Production-ready output', desc: 'Files you can use now' },
];

/* Staggered entrance for a list of items */
const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

export default function HomePage() {
  const router = useRouter();
  const { updateMissionState } = useWorkspace();
  const [isLoading, setIsLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState(0);
  const [logLine, setLogLine] = useState(0);
  const [recentMissions, setRecentMissions] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/missions');
        if (res.ok) {
          const data = await res.json();
          setRecentMissions(data.missions || []);
        }
      } catch (e) {
        console.error('Failed to fetch recent missions:', e);
      }
    })();
  }, []);

  /* Cycle through agents */
  useEffect(() => {
    const t = setInterval(() => {
      setActiveAgent(a => (a + 1) % AGENTS.length);
      setLogLine(0);
    }, 3200);
    return () => clearInterval(t);
  }, []);

  /* Cycle log lines within current agent */
  useEffect(() => {
    const t = setInterval(() => {
      setLogLine(l => (l < AGENTS[activeAgent].logs.length - 1 ? l + 1 : l));
    }, 700);
    return () => clearInterval(t);
  }, [activeAgent]);

  const handleSubmit = async (goal: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/missions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal }),
      });
      const { mission, tasks } = await res.json();

      // Seed the Zustand store immediately so the Kanban board can load them instantly
      updateMissionState(mission.id, {
        missionId: mission.id,
        startupName: '',
        agentStatuses: {
          research: 'running', strategy: 'waiting', marketing: 'waiting',
          docs: 'waiting', codex: 'waiting'
        },
        events: [],
        tasks: tasks || [],
        isRunning: true,
        isComplete: false,
        selectedAgent: null
      });

      router.push(`/dashboard?missionId=${mission.id}&autorun=true`);
    } catch {
      setIsLoading(false);
    }
  };

  const agent = AGENTS[activeAgent];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflowX: 'hidden' }}>

      {/* Grid backdrop */}
      <div className="bg-grid" style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)',
        opacity: 0.7,
        zIndex: 0,
      }} />

      {/* Radial glow */}
      <div style={{
        position: 'fixed',
        top: '-10%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 800,
        height: 600,
        background: 'radial-gradient(ellipse at center, rgba(16,185,129,0.04) 0%, transparent 65%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Navigation */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid var(--border)',
      }}>
        <div className="surface-glass" style={{ padding: '0 28px' }}>
          <div style={{
            maxWidth: 1200,
            margin: '0 auto',
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 26,
                height: 26,
                borderRadius: 7,
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(16,185,129,0.25)',
              }}>
                <Sparkles size={13} strokeWidth={2.5} color="#fff" />
              </div>
              <span style={{
                fontSize: 15,
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.03em',
                color: 'var(--text-primary)',
              }}>
                Orbiton
              </span>
            </div>

            {/* Version badge */}
            <div style={{
              fontSize: 10,
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-tertiary)',
              background: 'var(--bg-surface)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              letterSpacing: '0.05em',
            }}>
              v1.0 · HACKATHON RELEASE
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main style={{ position: 'relative', zIndex: 1 }}>

        {/* ═══ HERO ═══ */}
        <section style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '90px 28px 80px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 20,
        }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '5px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(16,185,129,0.06)',
              border: '1px solid rgba(16,185,129,0.16)',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--accent)',
              marginBottom: 6,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block', boxShadow: '0 0 6px var(--accent)' }} />
            Multi-Agent AI Startup Workspace
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: 'clamp(40px, 5.8vw, 72px)',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              lineHeight: 1.08,
              letterSpacing: '-0.04em',
              maxWidth: 880,
              color: 'var(--text-primary)',
            }}
          >
            From idea to execution.<br />
            <span className="text-gradient-accent" style={{ display: 'inline-block', marginTop: '8px' }}>Instantly.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: 'clamp(15px, 1.7vw, 18px)',
              color: 'var(--text-secondary)',
              maxWidth: 540,
              lineHeight: 1.65,
              letterSpacing: '-0.01em',
            }}
          >
            Type your startup idea. Five specialized AI agents activate instantly — researching,
            strategizing, writing copy, drafting specs, and generating your landing page.
          </motion.p>

          {/* Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ marginTop: 16, width: '100%', display: 'flex', justifyContent: 'center' }}
          >
            <MissionInput onSubmit={handleSubmit} isLoading={isLoading} />
          </motion.div>

          {/* Benefit pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{ display: 'flex', gap: 36, marginTop: 18, flexWrap: 'wrap', justifyContent: 'center' }}
          >
            {BENEFITS.map(({ icon: Icon, label, desc }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon size={14} strokeWidth={2} color="#10b981" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>{label}</span>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>—</span>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{desc}</span>
              </div>
            ))}
          </motion.div>

          {/* Recent Missions Section */}
          {recentMissions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              style={{
                marginTop: 48,
                width: '100%',
                maxWidth: 800,
                textAlign: 'left',
              }}
            >
              <div style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-tertiary)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <span style={{ width: 12, height: 1, background: 'var(--border)' }} />
                <span>Recent Startup Blueprints</span>
                <span style={{ flex: 1, height: 1, background: 'var(--border-soft)' }} />
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 14,
              }}>
                {recentMissions.map((m) => {
                  const statusColors = m.status === 'complete'
                    ? { text: 'var(--accent)', bg: 'rgba(34,197,94,0.06)', border: 'rgba(34,197,94,0.18)' }
                    : m.status === 'running'
                    ? { text: 'var(--status-running)', bg: 'rgba(232,168,56,0.06)', border: 'rgba(232,168,56,0.18)' }
                    : m.status === 'failed'
                    ? { text: 'var(--status-failed)', bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.18)' }
                    : { text: 'var(--text-tertiary)', bg: 'var(--bg-surface)', border: 'var(--border)' };

                  return (
                    <motion.div
                      key={m.id}
                      whileHover={{ y: -3, borderColor: 'var(--accent)', boxShadow: '0 4px 20px rgba(16,185,129,0.04)' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      style={{
                        padding: '16px',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(255,255,255,0.015)',
                        border: '1px solid var(--border)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 12,
                        minHeight: 124,
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                      onClick={() => router.push(`/dashboard?missionId=${m.id}`)}
                    >
                      <div>
                        {/* Title & Status */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{
                            fontSize: 13,
                            fontWeight: 700,
                            fontFamily: 'var(--font-display)',
                            letterSpacing: '-0.02em',
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: 140,
                          }}>
                            {m.startup_name || 'Autonomous Mission'}
                          </span>
                          <span style={{
                            fontSize: 9,
                            fontWeight: 700,
                            fontFamily: 'var(--font-mono)',
                            color: statusColors.text,
                            background: statusColors.bg,
                            border: `1px solid ${statusColors.border}`,
                            padding: '2px 6px',
                            borderRadius: 'var(--radius-sm)',
                          }}>
                            {m.status.toUpperCase()}
                          </span>
                        </div>

                        {/* Goal */}
                        <p style={{
                          fontSize: 11,
                          color: 'var(--text-secondary)',
                          lineHeight: 1.45,
                          margin: 0,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>
                          {m.goal}
                        </p>
                      </div>

                      {/* Footer time */}
                      <div style={{
                        fontSize: 9,
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--text-tertiary)',
                        borderTop: '1px solid var(--border-soft)',
                        paddingTop: 8,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                        <span>{new Date(m.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + new Date(m.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: 'var(--accent)' }}>
                          Launch <ArrowRight size={10} />
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </section>

        {/* ═══ LIVE AGENT SHOWCASE ═══ */}
        <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 28px 100px' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="label-mono" style={{ marginBottom: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                <Activity size={10} strokeWidth={2.5} />
                Live Execution Preview
              </div>
              <h2 style={{
                fontSize: 'clamp(26px, 3.5vw, 38px)',
                fontWeight: 800,
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.03em',
              }}>
                Watch the agents work
              </h2>
            </motion.div>
          </div>

          <div className="surface-card" style={{
            display: 'grid',
            gridTemplateColumns: '240px 1fr',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-xl)',
            minHeight: 360,
          }}>
            {/* Left — agent list */}
            <div style={{
              borderRight: '1px solid var(--border)',
              padding: '20px 0',
              background: 'var(--bg-primary)',
            }}>
              {AGENTS.map((a, i) => {
                const isActive = activeAgent === i;
                const { Icon } = a;
                return (
                  <motion.div
                    key={a.type}
                    animate={{
                      background: isActive ? `${a.color}09` : 'transparent',
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 16px',
                      cursor: 'pointer',
                      borderRight: isActive ? `2px solid ${a.color}` : '2px solid transparent',
                      transition: 'border-color 0.2s',
                    }}
                    onClick={() => { setActiveAgent(i); setLogLine(0); }}
                  >
                    <div style={{
                      width: 28,
                      height: 28,
                      borderRadius: 7,
                      background: isActive ? `${a.color}18` : 'var(--bg-surface)',
                      border: `1px solid ${isActive ? `${a.color}30` : 'var(--border)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isActive ? a.color : 'var(--text-tertiary)',
                      transition: 'all 0.25s',
                      flexShrink: 0,
                    }}>
                      <Icon size={13} strokeWidth={1.75} />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', transition: 'color 0.2s' }}>
                        {a.label}
                      </div>
                      <div style={{ fontSize: 9, color: isActive ? `${a.color}80` : 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                        {isActive ? 'EXECUTING' : 'QUEUED'}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Right — log output */}
            <div style={{
              padding: '24px 28px',
              background: 'var(--bg-primary)',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Agent header */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeAgent}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: `${agent.color}18`,
                      border: `1px solid ${agent.color}30`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: agent.color,
                    }}>
                      <agent.Icon size={18} strokeWidth={1.75} />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
                        {agent.label}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>
                        {agent.desc}
                      </div>
                    </div>
                  </div>

                  {/* Terminal output */}
                  <div style={{
                    background: 'var(--bg-base)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    padding: '16px 18px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                  }}>
                    <div style={{ color: 'var(--text-tertiary)', marginBottom: 10, fontSize: 10, letterSpacing: '0.08em' }}>
                      ORBITON · SHELL_SIM · {agent.sublabel.toUpperCase()}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {agent.logs.slice(0, logLine + 1).map((line, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3 }}
                          style={{
                            color: i === logLine ? 'var(--text-primary)' : 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          {line.endsWith('✓') ? (
                            <CheckCircle2 size={11} strokeWidth={2.5} color="var(--accent)" />
                          ) : (
                            <ChevronRight size={11} strokeWidth={2} color="var(--text-tertiary)" />
                          )}
                          <span>{line.replace(' ✓', '')}</span>
                          {i === logLine && <span className="cursor-blink" style={{ color: agent.color }} />}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ═══ AGENT CARDS GRID ═══ */}
        <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 28px 100px' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="label-mono" style={{ marginBottom: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                <Workflow size={10} strokeWidth={2.5} />
                Agent Architecture
              </div>
              <h2 style={{
                fontSize: 'clamp(26px, 3.5vw, 38px)',
                fontWeight: 800,
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.03em',
              }}>
                Five agents, one mission
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 10, maxWidth: 440, margin: '10px auto 0' }}>
                Each agent specializes in one domain and collaborates to deliver a complete startup blueprint.
              </p>
            </motion.div>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: 14,
            }}
          >
            {AGENTS.map(a => {
              const { Icon } = a;
              return (
                <motion.div
                  key={a.type}
                  variants={fadeUp}
                  whileHover={{ y: -3, transition: { type: 'spring', stiffness: 400, damping: 22 } }}
                  className="surface-card"
                  style={{
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    cursor: 'default',
                    transition: 'border-color 0.3s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = `${a.color}28`)}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: `${a.color}12`,
                    border: `1px solid ${a.color}22`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: a.color,
                  }}>
                    <Icon size={17} strokeWidth={1.75} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4, fontFamily: 'var(--font-display)' }}>
                      {a.label}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                      {a.desc}
                    </div>
                  </div>
                  <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: a.color, fontFamily: 'var(--font-mono)' }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: a.color, display: 'inline-block' }} />
                    {a.sublabel.toUpperCase()}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* ═══ CTA ═══ */}
        <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 28px 100px' }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="surface-card"
            style={{
              padding: '64px 48px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
              background: 'linear-gradient(180deg, var(--bg-secondary) 0%, var(--bg-primary) 100%)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(16,185,129,0.04) 0%, transparent 100%)',
              pointerEvents: 'none',
            }} />

            <h2 style={{
              fontSize: 'clamp(24px, 3.5vw, 36px)',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.03em',
              position: 'relative',
            }}>
              Ready to execute your startup idea?
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 400, lineHeight: 1.65, position: 'relative' }}>
              No setup required. Type your idea above and the agents activate instantly.
            </p>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '28px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: 1200,
        margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={12} strokeWidth={2} color="var(--accent)" />
          <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', letterSpacing: '0.04em' }}>
            ORBITON
          </span>
        </div>
        <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
          © 2026 · OUTSKILL HACKATHON RELEASE
        </span>
      </footer>
    </div>
  );
}
