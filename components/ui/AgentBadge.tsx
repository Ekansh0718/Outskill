'use client';

import { AgentType } from '@/types';
import { BarChart2, Target, Megaphone, FileText, Zap } from 'lucide-react';

const CFG: Record<AgentType, { label: string; color: string; Icon: React.ElementType }> = {
  research:  { label: 'Research',  color: 'var(--agent-research)',  Icon: BarChart2 },
  strategy:  { label: 'Strategy',  color: 'var(--agent-strategy)',  Icon: Target    },
  marketing: { label: 'Marketing', color: 'var(--agent-marketing)', Icon: Megaphone },
  docs:      { label: 'Docs',      color: 'var(--agent-docs)',      Icon: FileText  },
  codex:     { label: 'Codex',     color: 'var(--agent-codex)',     Icon: Zap       },
};

export default function AgentBadge({ type }: { type: AgentType }) {
  const { label, color, Icon } = CFG[type];
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '3px 8px',
      borderRadius: 'var(--r-xs)',
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: '0.04em',
      color,
      background: `${color}0d`,
      border: `1px solid ${color}1e`,
      fontFamily: 'var(--font-mono)',
      textTransform: 'uppercase',
    }}>
      <Icon size={9} strokeWidth={2.5} />
      {label}
    </span>
  );
}
