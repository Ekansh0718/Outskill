'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AgentType, AgentStatus } from '@/types';
import {
  BarChart2, Target, Megaphone, FileText, Zap,
  CheckCircle2, Clock, AlertCircle, Loader
} from 'lucide-react';
import StatusDot from '../ui/StatusDot';

const AGENTS: {
  type: AgentType;
  label: string;
  desc: string;
  color: string;
  Icon: React.ElementType;
}[] = [
  { type: 'research',  label: 'Research',  desc: 'Market intelligence',  color: 'var(--agent-research)',  Icon: BarChart2  },
  { type: 'strategy',  label: 'Strategy',  desc: 'Execution blueprint',  color: 'var(--agent-strategy)',  Icon: Target     },
  { type: 'marketing', label: 'Marketing', desc: 'Brand & launch copy',  color: 'var(--agent-marketing)', Icon: Megaphone  },
  { type: 'docs',      label: 'Docs',      desc: 'Product requirements', color: 'var(--agent-docs)',      Icon: FileText   },
  { type: 'codex',     label: 'Codex',     desc: 'Landing page builder', color: 'var(--agent-codex)',     Icon: Zap        },
];

interface AgentGraphProps {
  agentStatuses: Record<string, AgentStatus>;
}

export default function AgentGraph({ agentStatuses }: AgentGraphProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {AGENTS.map((agent, i) => {
        const status   = agentStatuses[agent.type] || 'waiting';
        const isActive = status === 'running';
        const isDone   = status === 'complete';
        const isFailed = status === 'failed';
        const { Icon } = agent;

        return (
          <div key={agent.type}>
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{
                opacity: status === 'waiting' ? 0.32 : 1,
                x: 0,
              }}
              transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 10px',
                borderRadius: 8,
                background: isActive ? `${agent.color}08` : isDone ? 'rgba(34,197,94,0.04)' : 'transparent',
                border: isActive ? `1px solid ${agent.color}22` : isDone ? '1px solid rgba(34,197,94,0.1)' : '1px solid transparent',
                position: 'relative',
                overflow: 'hidden',
                transition: 'background 0.35s, border-color 0.35s',
              }}
            >
              {/* Active sweep */}
              {isActive && (
                <motion.div
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear', repeatDelay: 1 }}
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '45%', height: '100%',
                    background: `linear-gradient(90deg, transparent, ${agent.color}08, transparent)`,
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Icon */}
              <motion.div
                animate={isActive ? {
                  boxShadow: [`0 0 0 0 ${agent.color}25`, `0 0 0 5px ${agent.color}00`, `0 0 0 0 ${agent.color}25`],
                } : {}}
                transition={{ duration: 2.2, repeat: Infinity }}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  background: isActive ? `${agent.color}12` : isDone ? 'rgba(34,197,94,0.08)' : 'var(--bg-surface)',
                  border: `1px solid ${isActive ? `${agent.color}25` : isDone ? 'rgba(34,197,94,0.18)' : 'var(--border)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isActive ? agent.color : isDone ? 'var(--accent)' : 'var(--text-tertiary)',
                  flexShrink: 0,
                  transition: 'all 0.3s',
                }}
              >
                {isDone
                  ? <CheckCircle2 size={13} strokeWidth={2.5} />
                  : <Icon size={13} strokeWidth={1.75} />
                }
              </motion.div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: isActive ? agent.color : isDone ? 'var(--accent)' : isFailed ? 'var(--status-failed)' : 'var(--text-primary)',
                  transition: 'color 0.3s',
                }}>
                  {agent.label}
                </div>
                <div style={{
                  fontSize: 10,
                  color: isActive ? `${agent.color}65` : 'var(--text-tertiary)',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.03em',
                  marginTop: 1,
                }}>
                  {isActive ? 'RUNNING' : isDone ? 'DONE' : isFailed ? 'ERROR' : 'IDLE'}
                </div>
              </div>

              <StatusDot status={status} size={6} />
            </motion.div>

            {/* Connector */}
            {i < AGENTS.length - 1 && (
              <motion.div
                animate={{ opacity: isDone ? 1 : 0.2 }}
                transition={{ duration: 0.5 }}
                style={{
                  width: 1,
                  height: 8,
                  marginLeft: 24,
                  background: isDone ? 'rgba(34,197,94,0.35)' : 'var(--border)',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
