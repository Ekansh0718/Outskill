'use client';

import { AgentStatus } from '@/types';
import { motion } from 'framer-motion';

const COLOR: Record<AgentStatus, string> = {
  waiting:  'var(--status-idle)',
  running:  'var(--status-running)',
  complete: 'var(--status-complete)',
  failed:   'var(--status-failed)',
};

export default function StatusDot({ status, size = 7 }: { status: AgentStatus; size?: number }) {
  const color    = COLOR[status];
  const isActive = status === 'running';

  return (
    <span style={{ position: 'relative', display: 'inline-flex', width: size, height: size, flexShrink: 0 }}>
      {isActive && (
        <motion.span
          animate={{ scale: [1, 2.6, 1], opacity: [0.45, 0, 0.45] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', inset: 0,
            borderRadius: '50%',
            background: color,
            display: 'block',
          }}
        />
      )}
      <span style={{
        width: size, height: size,
        borderRadius: '50%',
        background: color,
        display: 'block',
        boxShadow: isActive ? `0 0 6px ${color}80` : 'none',
      }} />
    </span>
  );
}
