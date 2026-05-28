'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { SSEEvent, ResearchOutput, StrategyOutput, MarketingOutput, DocsOutput } from '@/types';
import AgentBadge from '../ui/AgentBadge';
import {
  Users, Swords, Lightbulb, Target, Layers3, DollarSign,
  CalendarDays, Quote, Megaphone, FileCode2, Star,
  CheckCircle2, Activity, BarChart3, TrendingUp, ArrowUpRight
} from 'lucide-react';

/* ═══════════════════════
   PRIMITIVES
   ═══════════════════════ */

function SectionLabel({ icon: Icon, children }: { icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="label-mono" style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 10 }}>
      {Icon && <Icon size={9} strokeWidth={2.5} />}
      {children}
    </div>
  );
}

function MetricCard({ label, value, color = 'var(--text-primary)', sub }: { label: string; value: string; color?: string; sub?: string }) {
  return (
    <div style={{
      padding: '12px 14px',
      borderRadius: 'var(--r-md)',
      background: 'var(--bg-primary)',
      border: '1px solid var(--border-soft)',
      display: 'flex',
      flexDirection: 'column',
      gap: 3,
    }}>
      <span className="label-mono">{label}</span>
      <span className="stat-value" style={{ fontSize: 18, color }}>{value}</span>
      {sub && <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{sub}</span>}
    </div>
  );
}

function DataRow({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      padding: '7px 0',
      borderBottom: '1px solid var(--border-soft)',
      gap: 12,
    }}>
      <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 11, color: muted ? 'var(--text-tertiary)' : 'var(--text-secondary)', textAlign: 'right', lineHeight: 1.3 }}>{value}</span>
    </div>
  );
}

function Tag({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span style={{
      fontSize: 11,
      padding: '2px 8px',
      borderRadius: 'var(--r-xs)',
      background: `${color}0d`,
      color,
      border: `1px solid ${color}1e`,
      fontWeight: 500,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
    }}>
      {children}
    </span>
  );
}

/* ═══════════════════════
   CARD VARIANTS
   ═══════════════════════ */

function ResearchCard({ data }: { data: ResearchOutput }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <MetricCard label="Market Size" value={data.market_size} color="var(--agent-research)" sub="Addressable market" />
        <MetricCard label="Opportunity" value="Gap Found" color="var(--accent)" sub="Validated signal" />
      </div>

      {data.competitors?.length > 0 && (
        <div>
          <SectionLabel icon={Swords}>Competitor Landscape</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {data.competitors.slice(0, 3).map((c, i) => (
              <DataRow key={i} label={c.name} value={c.weakness} />
            ))}
          </div>
        </div>
      )}

      {data.key_insights?.length > 0 && (
        <div>
          <SectionLabel icon={Lightbulb}>Market Signals</SectionLabel>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {data.key_insights.map((s, i) => (
              <Tag key={i} color="var(--agent-research)">{s}</Tag>
            ))}
          </div>
        </div>
      )}

      {data.target_audience?.primary && (
        <div style={{
          fontSize: 12,
          color: 'var(--text-secondary)',
          lineHeight: 1.65,
          padding: '10px 14px',
          borderRadius: 'var(--r-md)',
          background: 'rgba(79,131,204,0.05)',
          borderLeft: '2px solid rgba(79,131,204,0.3)',
        }}>
          <div className="label-mono" style={{ marginBottom: 5 }}>Primary Audience</div>
          {data.target_audience.primary}
        </div>
      )}
    </div>
  );
}

function StrategyCard({ data }: { data: StrategyOutput }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {data.value_proposition && (
        <div style={{
          padding: '14px 16px',
          borderRadius: 'var(--r-md)',
          background: 'rgba(149,117,205,0.05)',
          border: '1px solid rgba(149,117,205,0.12)',
        }}>
          <div style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
            <Quote size={13} strokeWidth={1.5} style={{ flexShrink: 0, color: 'var(--agent-strategy)', marginTop: 2 }} />
            <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.65, fontStyle: 'italic', fontWeight: 500 }}>
              {data.value_proposition}
            </p>
          </div>
        </div>
      )}

      {data.phases?.length > 0 && (
        <div>
          <SectionLabel icon={CalendarDays}>Execution Phases</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {data.phases.map((p, i) => (
              <div key={i} style={{
                padding: '9px 12px',
                borderRadius: 'var(--r-md)',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-soft)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--agent-strategy)', marginBottom: 2 }}>
                    Phase {i + 1} — {p.name}
                  </div>
                  {p.goals?.[0] && <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{p.goals[0]}</div>}
                </div>
                <span className="label-mono" style={{ flexShrink: 0 }}>{p.duration}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.pricing_model?.tiers?.length > 0 && (
        <div>
          <SectionLabel icon={DollarSign}>Pricing Structure</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(data.pricing_model.tiers.length, 3)}, 1fr)`, gap: 8 }}>
            {data.pricing_model.tiers.map((t, i) => (
              <div key={i} style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-md)',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-soft)',
                textAlign: 'center',
              }}>
                <div className="label-mono" style={{ marginBottom: 5 }}>{t.name}</div>
                <div className="stat-value" style={{ fontSize: 18, color: 'var(--text-primary)' }}>{t.price}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MarketingCard({ data }: { data: MarketingOutput }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {data.tagline && (
        <div style={{
          padding: '18px 20px',
          borderRadius: 'var(--r-md)',
          background: 'rgba(232,168,56,0.04)',
          border: '1px solid rgba(232,168,56,0.12)',
          textAlign: 'center',
        }}>
          <div className="label-mono" style={{ marginBottom: 8 }}>Brand Tagline</div>
          <div style={{
            fontSize: 20,
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.025em',
            color: 'var(--agent-marketing)',
          }}>
            &ldquo;{data.tagline}&rdquo;
          </div>
        </div>
      )}

      {(data.hero_headline || data.hero_subheadline) && (
        <div style={{
          padding: '14px 16px',
          borderRadius: 'var(--r-md)',
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-soft)',
        }}>
          <SectionLabel icon={Megaphone}>Hero Copy</SectionLabel>
          {data.hero_headline && (
            <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.025em', marginBottom: 5, lineHeight: 1.25 }}>
              {data.hero_headline}
            </div>
          )}
          {data.hero_subheadline && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{data.hero_subheadline}</div>
          )}
        </div>
      )}

      {data.launch_posts?.[0] && (
        <div>
          <SectionLabel icon={Star}>{data.launch_posts[0].platform} Launch Post</SectionLabel>
          <div style={{
            fontSize: 12,
            color: 'var(--text-primary)',
            lineHeight: 1.7,
            whiteSpace: 'pre-wrap',
            padding: '12px 14px',
            borderRadius: 'var(--r-md)',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-soft)',
          }}>
            {data.launch_posts[0].content}
          </div>
        </div>
      )}
    </div>
  );
}

function DocsCard({ data }: { data: DocsOutput }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {data.product_overview && (
        <div style={{
          fontSize: 12,
          color: 'var(--text-secondary)',
          lineHeight: 1.7,
          padding: '10px 14px',
          borderRadius: 'var(--r-md)',
          background: 'rgba(38,181,196,0.04)',
          borderLeft: '2px solid rgba(38,181,196,0.28)',
        }}>
          {data.product_overview}
        </div>
      )}

      {data.mvp_features?.length > 0 && (
        <div>
          <SectionLabel icon={Layers3}>MVP Feature Matrix</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {data.mvp_features.map((f, i) => {
              const pColor = f.priority === 'P0' ? 'var(--priority-high)' : f.priority === 'P1' ? 'var(--priority-medium)' : 'var(--priority-low)';
              return (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '7px 12px',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-soft)',
                }}>
                  <span style={{
                    fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 3,
                    fontFamily: 'var(--font-mono)', background: `${pColor}12`, color: pColor, flexShrink: 0,
                  }}>{f.priority}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)', flex: 1 }}>{f.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-tertiary)', maxWidth: 180, textAlign: 'right', lineHeight: 1.3 }}>{f.description}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function CodexCard() {
  return (
    <div style={{
      padding: '28px 20px',
      borderRadius: 'var(--r-md)',
      background: 'rgba(34,197,94,0.04)',
      border: '1px solid rgba(34,197,94,0.12)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 12,
      textAlign: 'center',
    }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        style={{
          width: 44, height: 44, borderRadius: 'var(--r-xl)',
          background: 'rgba(34,197,94,0.08)',
          border: '1px solid rgba(34,197,94,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--accent)',
        }}
      >
        <FileCode2 size={20} strokeWidth={1.75} />
      </motion.div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-display)', marginBottom: 4 }}>
          Landing page compiled
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.55, maxWidth: 260 }}>
          Your AI-generated startup landing page is ready. Click "View Landing Page" to preview.
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════
   STATES
   ═══════════════════════ */

function LoadingState() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="surface-card" style={{ padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--accent)' }}>
        <Activity size={22} strokeWidth={1.5} />
      </motion.div>
      <div>
        <div className="label-mono" style={{ marginBottom: 5 }}>Agents processing</div>
        <div style={{ fontSize: 12, color: 'var(--text-tertiary)', maxWidth: 260, lineHeight: 1.55 }}>
          Agent outputs will stream here in real time.
        </div>
      </div>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
        {[72, 55, 64].map((w, i) => (
          <div key={i} className="skeleton" style={{ height: 11, width: `${w}%`, margin: '0 auto', borderRadius: 4 }} />
        ))}
      </div>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <div className="surface-card" style={{
      padding: '72px 24px',
      textAlign: 'center',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
    }}>
      <BarChart3 size={26} strokeWidth={1} color="var(--text-tertiary)" />
      <div className="label-mono" style={{ marginTop: 4 }}>Execution Feed</div>
      <div style={{ fontSize: 12, color: 'var(--text-tertiary)', maxWidth: 250, lineHeight: 1.55 }}>
        Start execution above to see agent outputs stream here.
      </div>
    </div>
  );
}

/* ═══════════════════════
   CARD ROUTING
   ═══════════════════════ */

const AGENT_TITLES: Record<string, string> = {
  research:  'Market Intelligence Report',
  strategy:  'Execution Strategy Blueprint',
  marketing: 'Brand & Launch Assets',
  docs:      'Product Requirements Document',
  codex:     'Codex Engine Output',
};

function renderContent(event: SSEEvent) {
  const d = event.data as any;
  switch (event.agent) {
    case 'research':  return <ResearchCard  data={d} />;
    case 'strategy':  return <StrategyCard  data={d} />;
    case 'marketing': return <MarketingCard data={d} />;
    case 'docs':      return <DocsCard      data={d} />;
    case 'codex':     return <CodexCard />;
    default:          return null;
  }
}

/* ═══════════════════════
   MAIN EXPORT
   ═══════════════════════ */

interface ActivityFeedProps {
  events: SSEEvent[];
  isRunning: boolean;
}

export default function ActivityFeed({ events, isRunning }: ActivityFeedProps) {
  const done = events.filter(e => e.type === 'agent_complete' && e.agent);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <AnimatePresence mode="popLayout">
        {done.map((event, idx) => (
          <motion.div
            key={`${event.agent}-${idx}`}
            layout
            initial={{ y: 16, opacity: 0, scale: 0.99 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="surface-card"
            style={{ padding: '20px 22px', overflow: 'hidden' }}
          >
            {/* Card header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 18,
              paddingBottom: 14,
              borderBottom: '1px solid var(--border-soft)',
            }}>
              <div>
                <div style={{
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '-0.015em',
                  color: 'var(--text-primary)',
                  marginBottom: 3,
                }}>
                  {AGENT_TITLES[event.agent!] ?? event.agent}
                </div>
                <div className="label-mono" style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-tertiary)' }}>
                  <CheckCircle2 size={8} strokeWidth={2.5} color="var(--accent)" />
                  COMPLETE · {new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <AgentBadge type={event.agent!} />
            </div>
            {renderContent(event)}
          </motion.div>
        ))}
      </AnimatePresence>

      {isRunning && done.length === 0 && <LoadingState />}
      {!isRunning && done.length === 0 && <EmptyState />}
    </div>
  );
}
