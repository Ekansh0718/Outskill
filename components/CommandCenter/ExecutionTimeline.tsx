'use client';

import { motion } from 'framer-motion';
import { AgentType, AgentStatus } from '@/types';
import { LoaderCircle, CheckCircle2 } from 'lucide-react';

const ORDER: AgentType[] = ['research', 'strategy', 'marketing', 'docs', 'codex'];
const AGENT_COLORS: Record<AgentType, string> = {
  research:  'var(--agent-research)',
  strategy:  'var(--agent-strategy)',
  marketing: 'var(--agent-marketing)',
  docs:      'var(--agent-docs)',
  codex:     'var(--agent-codex)',
};

interface ExecutionTimelineProps {
  agentStatuses: Record<string, AgentStatus>;
  isComplete: boolean;
}

export default function ExecutionTimeline({ agentStatuses, isComplete }: ExecutionTimelineProps) {
  const doneCount    = ORDER.filter(a => agentStatuses[a] === 'complete').length;
  const runningAgent = ORDER.find(a => agentStatuses[a] === 'running');
  const pct          = Math.round((doneCount / ORDER.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="label-mono">Progress</span>
        <motion.span
          animate={{ color: isComplete ? 'var(--accent)' : 'var(--text-tertiary)' }}
          style={{ fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700 }}
        >
          {pct}%
        </motion.span>
      </div>

      {/* Segmented bar */}
      <div style={{ display: 'flex', gap: 2 }}>
        {ORDER.map(agent => {
          const s      = agentStatuses[agent] || 'waiting';
          const isDone = s === 'complete';
          const isRun  = s === 'running';
          return (
            <div key={agent} style={{ flex: 1, height: 3, borderRadius: 2, background: 'var(--bg-elevated)', overflow: 'hidden', position: 'relative' }}>
              {(isDone || isRun) && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isRun ? 0.5 : 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    height: '100%',
                    background: isDone ? 'var(--accent)' : AGENT_COLORS[agent],
                    borderRadius: 2,
                    transformOrigin: 'left',
                  }}
                />
              )}
              {isRun && (
                <motion.div
                  animate={{ x: ['-100%', '300%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  style={{
                    position: 'absolute', inset: 0,
                    background: `linear-gradient(90deg, transparent, ${AGENT_COLORS[agent]}50, transparent)`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Current state */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        {isComplete ? (
          <>
            <CheckCircle2 size={10} strokeWidth={2.5} color="var(--accent)" />
            <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent)', letterSpacing: '0.05em' }}>ALL AGENTS COMPLETE</span>
          </>
        ) : runningAgent ? (
          <>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }} style={{ color: AGENT_COLORS[runningAgent], display: 'flex' }}>
              <LoaderCircle size={10} strokeWidth={2.5} />
            </motion.div>
            <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: AGENT_COLORS[runningAgent], textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {runningAgent} · running
            </span>
          </>
        ) : (
          <span className="label-mono">AWAITING START</span>
        )}
      </div>
    </div>
  );
}
