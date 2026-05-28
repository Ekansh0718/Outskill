'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useMissionRunner, InitialWorkspaceState } from '@/hooks/useSSE';
import { useWorkspace } from '@/context/WorkspaceContext';
import AgentGraph from '@/components/CommandCenter/AgentGraph';
import ActivityFeed from '@/components/CommandCenter/ActivityFeed';
import ExecutionTimeline from '@/components/CommandCenter/ExecutionTimeline';
import GlowButton from '@/components/ui/GlowButton';
import { AgentStatus, Task } from '@/types';
import {
  Sparkles, LoaderCircle, CheckCircle2, ArrowLeft,
  Play, ListChecks, Code2, AlertCircle,
  ChevronRight, Cpu, Activity
} from 'lucide-react';

/* ════════════════════════════════════════
   LIVE LOG LINE — rolling terminal feed
   ════════════════════════════════════════ */
const LOG_LINES = [
  'Initializing agent swarm...',
  'Research: scanning market signals...',
  'Research: competitor profiles mapped',
  'Strategy: composing execution phases...',
  'Strategy: pricing tiers structured',
  'Marketing: generating brand copy...',
  'Marketing: launch posts ready',
  'Docs: drafting product requirements...',
  'Docs: MVP feature matrix complete',
  'Codex: bootstrapping HTML template...',
  'Mission execution complete ✓',
];

function LiveLogFeed({ isRunning, isComplete }: { isRunning: boolean; isComplete: boolean }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!isRunning) return;
    const t = setInterval(() => setIdx(i => Math.min(i + 1, LOG_LINES.length - 1)), 3500);
    return () => clearInterval(t);
  }, [isRunning]);

  if (isComplete) return (
    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 5 }}>
      <CheckCircle2 size={10} strokeWidth={2.5} />ALL AGENTS COMPLETE
    </span>
  );
  if (!isRunning) return (
    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
      SYSTEM IDLE · READY
    </span>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--accent)', display: 'flex' }}>
        <LoaderCircle size={10} strokeWidth={2.5} />
      </motion.div>
      <AnimatePresence mode="wait">
        <motion.span
          key={idx}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.2 }}
          style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', maxWidth: 280, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}
        >
          {LOG_LINES[idx].toUpperCase()}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* ════════════════════════════════════════
   STATUS INDICATOR PILL
   ════════════════════════════════════════ */
function StatusPill({ isRunning, isComplete }: { isRunning: boolean; isComplete: boolean }) {
  const config = isComplete
    ? { label: 'Complete', color: 'var(--accent)', bg: 'rgba(34,197,94,0.07)', border: 'rgba(34,197,94,0.18)' }
    : isRunning
    ? { label: 'Running',  color: 'var(--status-running)', bg: 'rgba(232,168,56,0.07)', border: 'rgba(232,168,56,0.18)' }
    : { label: 'Ready',    color: 'var(--text-tertiary)', bg: 'var(--bg-surface)', border: 'var(--border)' };

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 10px', borderRadius: 'var(--r-sm)',
      background: config.bg, border: `1px solid ${config.border}`,
      fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-mono)', color: config.color,
    }}>
      <motion.span
        animate={isRunning ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
        transition={isRunning ? { duration: 1.6, repeat: Infinity } : {}}
        style={{ width: 5, height: 5, borderRadius: '50%', background: config.color, display: 'block' }}
      />
      {config.label.toUpperCase()}
    </div>
  );
}

/* ════════════════════════════════════════
   TASK ITEM — premium checkbox row
   ════════════════════════════════════════ */
function TaskItem({ task, index, onToggle }: {
  task: Task;
  index: number;
  onToggle: (id: string, c: boolean) => void;
}) {
  const pColor = task.priority === 'high' ? 'var(--priority-high)' : task.priority === 'medium' ? 'var(--priority-medium)' : 'var(--priority-low)';

  return (
    <motion.div
      initial={{ opacity: 0, x: 6 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.28, delay: index * 0.02, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 9,
        padding: '8px 10px',
        borderRadius: 'var(--r-md)',
        opacity: task.completed ? 0.38 : 1,
        transition: 'opacity 0.25s, background 0.15s',
        cursor: 'default',
        position: 'relative',
      }}
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.022)' }}
    >
      {/* Custom checkbox */}
      <button
        onClick={() => onToggle(task.id, task.completed)}
        style={{
          marginTop: 1,
          width: 15,
          height: 15,
          borderRadius: 4,
          background: task.completed ? 'var(--accent)' : 'transparent',
          border: `1.5px solid ${task.completed ? 'var(--accent)' : 'var(--border-medium)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          transition: 'all 0.18s ease',
          padding: 0,
        }}
      >
        <AnimatePresence>
          {task.completed && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 600, damping: 28 }}
            >
              <CheckCircle2 size={9} strokeWidth={3} color="#fff" />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--text-primary)',
          textDecoration: task.completed ? 'line-through' : 'none',
          lineHeight: 1.4,
          letterSpacing: '-0.005em',
        }}>
          {task.title}
        </div>
        {task.description && (
          <div style={{
            fontSize: 11,
            color: 'var(--text-tertiary)',
            marginTop: 2,
            lineHeight: 1.35,
            textDecoration: task.completed ? 'line-through' : 'none',
          }}>
            {task.description}
          </div>
        )}
      </div>

      {/* Priority dot */}
      <span style={{
        width: 6,
        height: 6,
        borderRadius: '50%',
        background: pColor,
        flexShrink: 0,
        marginTop: 5,
        opacity: task.completed ? 0.4 : 1,
      }} title={task.priority} />
    </motion.div>
  );
}

/* ════════════════════════════════════════
   SIDEBAR SECTION HEADER
   ════════════════════════════════════════ */
function SidebarHeader({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      paddingBottom: 12,
      borderBottom: '1px solid var(--border-soft)',
    }}>
      <Icon size={11} strokeWidth={2} color="var(--text-tertiary)" />
      <span className="label-mono">{label}</span>
    </div>
  );
}

/* ════════════════════════════════════════
   MAIN DASHBOARD
   ════════════════════════════════════════ */
const deriveInitialData = (mission: any, outputs: any[], tasks: any[]) => {
  const isComplete = mission?.status === 'complete';
  const isRunning = mission?.status === 'running';

  const statuses: Record<string, string> = {
    research: 'waiting',
    strategy: 'waiting',
    marketing: 'waiting',
    docs: 'waiting',
    codex: 'waiting',
  };

  const hasOutput = (type: string) => outputs.some(o => o.agent_type === type);

  if (isComplete) {
    statuses.research = 'complete';
    statuses.strategy = 'complete';
    statuses.marketing = 'complete';
    statuses.docs = 'complete';
    statuses.codex = 'complete';
  } else {
    // Mark completed ones
    if (hasOutput('research')) statuses.research = 'complete';
    if (hasOutput('strategy')) statuses.strategy = 'complete';
    if (hasOutput('marketing')) statuses.marketing = 'complete';
    if (hasOutput('docs')) statuses.docs = 'complete';
    if (hasOutput('codex')) statuses.codex = 'complete';

    if (isRunning) {
      // First incomplete agent is 'running'
      if (statuses.research === 'waiting') statuses.research = 'running';
      else if (statuses.strategy === 'waiting') statuses.strategy = 'running';
      else if (statuses.marketing === 'waiting') statuses.marketing = 'running';
      else if (statuses.docs === 'waiting') statuses.docs = 'running';
      else if (statuses.codex === 'waiting') statuses.codex = 'running';
    } else if (mission?.status === 'failed') {
      if (statuses.research === 'waiting') statuses.research = 'failed';
      else if (statuses.strategy === 'waiting') statuses.strategy = 'failed';
      else if (statuses.marketing === 'waiting') statuses.marketing = 'failed';
      else if (statuses.docs === 'waiting') statuses.docs = 'failed';
      else if (statuses.codex === 'waiting') statuses.codex = 'failed';
    }
  }

  const events = outputs.map(o => ({
    type: 'agent_complete' as const,
    agent: o.agent_type,
    data: o.content
  }));

  return {
    agentStatuses: statuses as Record<string, AgentStatus>,
    events,
    tasks: tasks || [],
    isRunning,
    isComplete,
  };
};

function DashboardContent() {
  const router      = useRouter();
  const params      = useSearchParams();
  const missionId   = params.get('missionId');
  const autoRun     = params.get('autorun') === 'true';

  const { getMissionState, updateMissionState, addRecentMission } = useWorkspace();
  const persisted = missionId ? getMissionState(missionId) : undefined;

  const [loading, setLoading]           = useState(() => !persisted);
  const [startupName, setStartupName]   = useState(() => persisted?.startupName || '');
  const [errorMsg, setErrorMsg]         = useState('');
  const [initialData, setInitialData]   = useState<InitialWorkspaceState | null>(() => {
    if (persisted) {
      return {
        agentStatuses: persisted.agentStatuses,
        events: persisted.events,
        tasks: persisted.tasks,
        isRunning: persisted.isRunning,
        isComplete: persisted.isComplete,
      };
    }
    return null;
  });

  const shouldRun = autoRun || (initialData?.isRunning && !initialData?.isComplete);

  const { agentStatuses, events, tasks: sseTasks, setTasks: setSseTasks, isRunning, isComplete, startExecution } =
    useMissionRunner(missionId, !!(initialData && shouldRun), initialData || undefined);

  const activeStatuses = agentStatuses;
  const activeEvents   = events;
  const activeTasks    = sseTasks;
  const activeComplete = isComplete;
  const activeRunning  = isRunning;

  // Track and update global workspace store with startupName suggestions dynamically
  useEffect(() => {
    if (missionId && startupName) {
      updateMissionState(missionId, { startupName });
    }
  }, [missionId, startupName]);

  useEffect(() => {
    if (!missionId) { router.push('/'); return; }
    (async () => {
      try {
        const res  = await fetch(`/api/missions/${missionId}`);
        if (!res.ok) throw new Error('Mission not found');
        const d    = await res.json();
        
        const finalName = d.mission?.startup_name || startupName;
        if (d.mission?.startup_name) setStartupName(d.mission.startup_name);

        const derived = deriveInitialData(d.mission, d.outputs || [], d.tasks || []);
        setInitialData(derived);

        if (d.mission) {
          addRecentMission(missionId, finalName, d.mission.goal);
        }
      } catch (e: any) {
        setErrorMsg(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [missionId, router]);

  const handleToggleTask = async (taskId: string, cur: boolean) => {
    const updated = activeTasks.map(t => t.id === taskId ? { ...t, completed: !cur } : t);
    setSseTasks(updated);
    try {
      await fetch(`/api/tasks/${taskId}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !cur }),
      });
    } catch { setSseTasks(activeTasks); }
  };

  /* ── Loading ── */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--accent)' }}>
        <LoaderCircle size={26} strokeWidth={1.5} />
      </motion.div>
      <div className="label-mono" style={{ color: 'var(--text-tertiary)' }}>LOADING WORKSPACE</div>
    </div>
  );

  /* ── Error ── */
  if (errorMsg) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <AlertCircle size={28} color="var(--status-failed)" strokeWidth={1.5} />
      <div style={{ fontSize: 13, color: 'var(--status-failed)', fontFamily: 'var(--font-mono)' }}>{errorMsg.toUpperCase()}</div>
      <GlowButton variant="secondary" size="sm" onClick={() => router.push('/')} icon={<ArrowLeft size={12} strokeWidth={2} />}>Return Home</GlowButton>
    </div>
  );

  const completedCount = activeTasks.filter(t => t.completed).length;
  const pct = activeTasks.length > 0 ? Math.round((completedCount / activeTasks.length) * 100) : 0;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      {/* Accent stripe */}
      <div className="accent-bar" style={{ position: 'sticky', top: 0, zIndex: 20 }} />

      {/* ── HEADER ── */}
      <header className="surface-glass" style={{ position: 'sticky', top: 1, zIndex: 15, padding: '0 24px' }}>
        <div style={{
          maxWidth: 1520,
          margin: '0 auto',
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}>
          {/* Left */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <GlowButton variant="ghost" size="sm" onClick={() => router.push('/')} icon={<ArrowLeft size={12} strokeWidth={2} />}>
              Back
            </GlowButton>
            <div style={{ width: 1, height: 18, background: 'var(--border)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <div style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(34,197,94,0.2)',
              }}>
                <Sparkles size={11} strokeWidth={2.5} color="#fff" />
              </div>
              <div>
                <div className="label-mono" style={{ lineHeight: 1, marginBottom: 2 }}>MISSION CONTROL</div>
                <div style={{
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '-0.02em',
                  color: startupName ? 'var(--accent)' : 'var(--text-primary)',
                  lineHeight: 1.2,
                }}>
                  {startupName ? startupName.toUpperCase() : 'ORBITON WORKSPACE'}
                </div>
              </div>
            </div>
          </div>

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <LiveLogFeed isRunning={activeRunning} isComplete={activeComplete} />
            <div style={{ width: 1, height: 18, background: 'var(--border)' }} />
            <StatusPill isRunning={activeRunning} isComplete={activeComplete} />
            {!activeComplete && !activeRunning && (
              <GlowButton size="sm" onClick={startExecution} icon={<Play size={11} strokeWidth={2.5} />}>
                Execute
              </GlowButton>
            )}
          </div>
        </div>
      </header>

      {/* ── GRID ── */}
      <main style={{
        flex: 1,
        padding: '20px 24px',
        display: 'grid',
        gridTemplateColumns: '232px 1fr 292px',
        gap: 16,
        maxWidth: 1520,
        width: '100%',
        margin: '0 auto',
        alignItems: 'start',
      }}>

        {/* ── COL 1: Agent Pipeline ── */}
        <aside>
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="surface-card"
            style={{ padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <SidebarHeader icon={Cpu} label="Agent Pipeline" />
            <AgentGraph agentStatuses={activeStatuses} />
            <div style={{ paddingTop: 14, borderTop: '1px solid var(--border-soft)' }}>
              <ExecutionTimeline agentStatuses={activeStatuses} isComplete={activeComplete} />
            </div>
          </motion.div>
        </aside>

        {/* ── COL 2: Output Feed ── */}
        <section style={{
          overflowY: 'auto',
          height: 'calc(100vh - 102px)',
          paddingRight: 2,
        }}>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <ActivityFeed events={activeEvents} isRunning={activeRunning} />
          </motion.div>
        </section>

        {/* ── COL 3: Task Board ── */}
        <aside>
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="surface-card"
            style={{
              padding: '14px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              maxHeight: 'calc(100vh - 102px)',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--border-soft)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ListChecks size={11} strokeWidth={2} color="var(--text-tertiary)" />
                <span className="label-mono">Task Board</span>
              </div>
              {activeTasks.length > 0 && (
                <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700, color: activeComplete ? 'var(--accent)' : 'var(--text-tertiary)' }}>
                  {completedCount}/{activeTasks.length}
                </span>
              )}
            </div>

            {/* Progress */}
            {activeTasks.length > 0 && (
              <div style={{ height: 2, borderRadius: 1, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                <motion.div
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{ height: '100%', background: 'var(--accent)', borderRadius: 1 }}
                />
              </div>
            )}

            {/* Tasks */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1, paddingRight: 2 }}>
              <AnimatePresence>
                {activeTasks.length > 0 ? (
                  activeTasks.map((task, i) => (
                    <TaskItem key={task.id} task={task} index={i} onToggle={handleToggleTask} />
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ padding: '48px 16px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: 'var(--text-tertiary)' }}
                  >
                    <ListChecks size={22} strokeWidth={1} />
                    <div className="label-mono">Awaiting execution</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* CTA */}
            {activeComplete && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 7, paddingTop: 12, borderTop: '1px solid var(--border-soft)' }}
              >
                <GlowButton size="sm" onClick={() => router.push(`/mission/${missionId}/codex`)} icon={<Code2 size={11} strokeWidth={2} />}>
                  View Landing Page
                </GlowButton>
                <GlowButton size="sm" variant="secondary" onClick={() => router.push(`/mission/${missionId}/tasks`)} icon={<ListChecks size={11} strokeWidth={2} />}>
                  Open Kanban Board
                </GlowButton>
              </motion.div>
            )}
          </motion.div>
        </aside>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoaderCircle size={22} strokeWidth={1.5} color="var(--accent)" />
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
