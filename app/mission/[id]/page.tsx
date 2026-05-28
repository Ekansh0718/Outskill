'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import GlowButton from '@/components/ui/GlowButton';
import AgentBadge from '@/components/ui/AgentBadge';
import { Mission, AgentOutput, StartupMemory } from '@/types';
import {
  ArrowLeft, LoaderCircle, AlertCircle, BarChart2,
  Target, Megaphone, FileText, ListChecks, Code2,
  TrendingUp, Users, Swords, Quote, DollarSign,
  CalendarDays, Star, Layers3, CheckCircle2, Lightbulb
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="label-mono" style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 5 }}>
      {children}
    </div>
  );
}

function StatChip({ label, value, color = 'var(--accent)' }: { label: string; value: string; color?: string }) {
  return (
    <div style={{
      padding: '12px 14px',
      borderRadius: 'var(--radius-md)',
      background: 'var(--bg-primary)',
      border: '1px solid var(--border)',
    }}>
      <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 5 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 800, color, fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</div>
    </div>
  );
}

export default function MissionOverviewPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const [loading, setLoading]   = useState(true);
  const [mission, setMission]   = useState<Mission | null>(null);
  const [outputs, setOutputs]   = useState<AgentOutput[]>([]);
  const [memory, setMemory]     = useState<StartupMemory | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res  = await fetch(`/api/missions/${id}`);
        if (!res.ok) throw new Error('Failed to retrieve mission data');
        const data = await res.json();
        setMission(data.mission);
        setOutputs(data.outputs || []);
        setMemory(data.memory);
      } catch (e: any) {
        setErrorMsg(e.message || 'Mission not found');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--accent)' }}>
        <LoaderCircle size={28} strokeWidth={1.5} />
      </motion.div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Loading Blueprint...
      </div>
    </div>
  );

  if (errorMsg || !mission) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <AlertCircle size={32} color="var(--status-failed)" strokeWidth={1.5} />
      <div style={{ fontSize: 13, color: 'var(--status-failed)', fontFamily: 'var(--font-mono)' }}>{errorMsg || 'Mission not found'}</div>
      <GlowButton variant="secondary" onClick={() => router.push('/')} icon={<ArrowLeft size={13} strokeWidth={2} />}>Return Home</GlowButton>
    </div>
  );

  const research  = outputs.find(o => o.agent_type === 'research')?.content  as any;
  const strategy  = outputs.find(o => o.agent_type === 'strategy')?.content  as any;
  const marketing = outputs.find(o => o.agent_type === 'marketing')?.content as any;
  const docs      = outputs.find(o => o.agent_type === 'docs')?.content      as any;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>

      {/* Accent stripe */}
      <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.45) 30%, rgba(59,130,246,0.3) 70%, transparent)' }} />

      {/* Header */}
      <header className="surface-glass" style={{
        padding: '0 28px',
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 15,
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <GlowButton variant="ghost" size="sm" onClick={() => router.push(`/dashboard?missionId=${id}`)} icon={<ArrowLeft size={13} strokeWidth={2} />}>
              Command Center
            </GlowButton>
            <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
            <div>
              <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', letterSpacing: '0.08em' }}>STARTUP BLUEPRINT</div>
              <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
                {memory?.startup_name || 'Mission Overview'}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <GlowButton size="sm" variant="secondary" onClick={() => router.push(`/mission/${id}/tasks`)} icon={<ListChecks size={12} strokeWidth={2} />}>
              Kanban Board
            </GlowButton>
            <GlowButton size="sm" onClick={() => router.push(`/mission/${id}/codex`)} icon={<Code2 size={12} strokeWidth={2} />}>
              Landing Page
            </GlowButton>
          </div>
        </div>
      </header>

      {/* Goal banner */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 28px 0' }}>
        <div style={{
          padding: '16px 20px',
          borderRadius: 'var(--radius-lg)',
          background: 'rgba(16,185,129,0.04)',
          border: '1px solid rgba(16,185,129,0.12)',
          fontSize: 13,
          color: 'var(--text-secondary)',
          lineHeight: 1.65,
        }}>
          <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent)', display: 'block', marginBottom: 4, letterSpacing: '0.08em' }}>
            MISSION GOAL
          </span>
          &ldquo;{mission.goal}&rdquo;
        </div>
      </div>

      {/* Content grid */}
      <main style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '24px 28px 80px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))',
        gap: 20,
      }}>

        {/* ── Research ── */}
        {research && (
          <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show" className="surface-card" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-soft)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--agent-research)' }}>
                  <BarChart2 size={15} strokeWidth={1.75} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>Market Research</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>RESEARCH AGENT</div>
                </div>
              </div>
              <AgentBadge type="research" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <StatChip label="Market Size" value={research.market_size} color="var(--agent-research)" />
              <StatChip label="Audience" value={research.target_audience?.primary?.split(' ').slice(0, 3).join(' ') || 'Defined'} color="var(--accent)" />
            </div>

            <div>
              <SectionLabel><Swords size={10} strokeWidth={2.5} /> Competitor Landscape</SectionLabel>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {research.competitors?.map((c: any, i: number) => (
                  <div key={i} style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
                      <span style={{ color: 'var(--text-primary)' }}>{c.name}</span>
                      <span style={{ color: 'var(--status-failed)', fontSize: 11, fontWeight: 400 }}>↓ {c.weakness}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Strength: {c.strength}</div>
                  </div>
                ))}
              </div>
            </div>

            {research.key_insights?.length > 0 && (
              <div>
                <SectionLabel><Lightbulb size={10} strokeWidth={2.5} /> Opportunity Signals</SectionLabel>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {research.key_insights.map((s: string, i: number) => (
                    <span key={i} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 'var(--radius-sm)', background: 'rgba(59,130,246,0.08)', color: 'var(--agent-research)', border: '1px solid rgba(59,130,246,0.15)' }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── Strategy ── */}
        {strategy && (
          <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show" className="surface-card" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-soft)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--agent-strategy)' }}>
                  <Target size={15} strokeWidth={1.75} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>Execution Strategy</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>STRATEGY AGENT</div>
                </div>
              </div>
              <AgentBadge type="strategy" />
            </div>

            {strategy.value_proposition && (
              <div style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.14)', display: 'flex', gap: 10 }}>
                <Quote size={14} strokeWidth={1.5} style={{ flexShrink: 0, color: 'var(--agent-strategy)', marginTop: 2 }} />
                <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.65, fontStyle: 'italic' }}>{strategy.value_proposition}</p>
              </div>
            )}

            {strategy.phases?.length > 0 && (
              <div>
                <SectionLabel><CalendarDays size={10} strokeWidth={2.5} /> Strategic Timeline</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {strategy.phases.map((p: any, i: number) => (
                    <div key={i} style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--agent-strategy)', marginBottom: 3 }}>Phase {i + 1}: {p.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{p.goals?.join(' · ')}</div>
                      </div>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', flexShrink: 0 }}>{p.duration}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {strategy.pricing_model?.tiers?.length > 0 && (
              <div>
                <SectionLabel><DollarSign size={10} strokeWidth={2.5} /> Pricing Architecture</SectionLabel>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${strategy.pricing_model.tiers.length}, 1fr)`, gap: 8 }}>
                  {strategy.pricing_model.tiers.map((t: any, i: number) => (
                    <div key={i} style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)', textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4 }}>{t.name}</div>
                      <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>{t.price}</div>
                      {t.features?.[0] && <div style={{ fontSize: 9, color: 'var(--text-tertiary)', marginTop: 3 }}>{t.features[0]}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── Marketing ── */}
        {marketing && (
          <motion.div custom={2} variants={fadeUp} initial="hidden" animate="show" className="surface-card" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-soft)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--agent-marketing)' }}>
                  <Megaphone size={15} strokeWidth={1.75} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>Launch Branding</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>MARKETING AGENT</div>
                </div>
              </div>
              <AgentBadge type="marketing" />
            </div>

            {marketing.tagline && (
              <div style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)', background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.14)', textAlign: 'center' }}>
                <div className="label-mono" style={{ marginBottom: 6 }}>Core Tagline</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--agent-marketing)', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
                  &ldquo;{marketing.tagline}&rdquo;
                </div>
              </div>
            )}

            {(marketing.hero_headline || marketing.hero_subheadline) && (
              <div style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                <SectionLabel><Megaphone size={10} strokeWidth={2.5} /> Hero Copy</SectionLabel>
                {marketing.hero_headline && <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 5, letterSpacing: '-0.02em' }}>{marketing.hero_headline}</div>}
                {marketing.hero_subheadline && <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{marketing.hero_subheadline}</div>}
              </div>
            )}

            {marketing.launch_posts?.slice(0, 2).map((post: any, i: number) => (
              <div key={i}>
                <SectionLabel><Star size={10} strokeWidth={2.5} /> {post.platform} Post</SectionLabel>
                <div style={{ fontSize: 12, color: 'var(--text-primary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                  {post.content}
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* ── Docs/PRD ── */}
        {docs && (
          <motion.div custom={3} variants={fadeUp} initial="hidden" animate="show" className="surface-card" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-soft)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--agent-docs)' }}>
                  <FileText size={15} strokeWidth={1.75} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>Product PRD</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>DOCS AGENT</div>
                </div>
              </div>
              <AgentBadge type="docs" />
            </div>

            {docs.product_overview && (
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7, padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(6,182,212,0.04)', borderLeft: '2px solid rgba(6,182,212,0.3)' }}>
                {docs.product_overview}
              </div>
            )}

            {docs.mvp_features?.length > 0 && (
              <div>
                <SectionLabel><Layers3 size={10} strokeWidth={2.5} /> MVP Feature Matrix</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {docs.mvp_features.map((f: any, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                      <span style={{
                        fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 3, fontFamily: 'var(--font-mono)',
                        background: f.priority === 'P0' ? 'rgba(239,68,68,0.12)' : f.priority === 'P1' ? 'rgba(245,158,11,0.12)' : 'rgba(59,130,246,0.12)',
                        color: f.priority === 'P0' ? 'var(--priority-high)' : f.priority === 'P1' ? 'var(--priority-medium)' : 'var(--priority-low)',
                        flexShrink: 0,
                      }}>{f.priority}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, flex: 1 }}>{f.name}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-tertiary)', maxWidth: 160, textAlign: 'right', lineHeight: 1.3 }}>{f.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {docs.tech_requirements?.length > 0 && (
              <div>
                <SectionLabel>Technical Requirements</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {docs.tech_requirements.map((req: string, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--text-secondary)' }}>
                      <CheckCircle2 size={10} strokeWidth={2.5} color="var(--agent-docs)" />
                      {req}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
