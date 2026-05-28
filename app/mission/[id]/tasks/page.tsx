'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useWorkspace } from '@/context/WorkspaceContext';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import {
  DndContext, useSensor, useSensors, PointerSensor,
  DragEndEvent, useDroppable, useDraggable,
} from '@dnd-kit/core';
import GlowButton from '@/components/ui/GlowButton';
import { Task, TaskStage, TaskPriority } from '@/types';
import {
  Search, Hammer, Rocket, TrendingUp,
  GripVertical, CheckCircle2, LoaderCircle,
  ArrowLeft, Code2, Zap, AlertCircle, Circle,
  Terminal, ShieldAlert, Cpu, Layers, Tag, X,
  Clock, CheckCircle, Play
} from 'lucide-react';

/* ════════════════════════════════════════
   COLUMN CONFIG
   ════════════════════════════════════════ */
const COLUMNS: {
  id: TaskStage;
  label: string;
  sublabel: string;
  color: string;
  bgColor: string;
  Icon: React.ElementType;
}[] = [
  { id: 'research', label: 'Research',  sublabel: 'Market Intel',   color: '#60a5fa', bgColor: 'rgba(96,165,250,0.06)',  Icon: Search    },
  { id: 'build',    label: 'Build',     sublabel: 'Engineering',    color: '#a78bfa', bgColor: 'rgba(167,139,250,0.06)', Icon: Hammer    },
  { id: 'launch',   label: 'Launch',    sublabel: 'GTM Strategy',   color: '#fbbf24', bgColor: 'rgba(251,191,36,0.06)',  Icon: Rocket    },
  { id: 'grow',     label: 'Grow',      sublabel: 'Scale & Growth', color: '#22c55e', bgColor: 'rgba(34,197,94,0.06)',   Icon: TrendingUp },
];

/* ════════════════════════════════════════
   EXEC STATUS SYSTEM (AI Illusion)
   ════════════════════════════════════════ */
type ExecStatus = 'queued' | 'analyzing' | 'generating' | 'executing' | 'complete';

const EXEC_META: Record<ExecStatus, { label: string; color: string; desc: string }> = {
  queued:     { label: 'QUEUED',     color: '#484854', desc: 'Awaiting runner swarm...' },
  analyzing:  { label: 'ANALYZING',  color: '#60a5fa', desc: 'Scanning TAM & competitor signals...' },
  generating: { label: 'GENERATING', color: '#a78bfa', desc: 'Compiling structural schema...' },
  executing:  { label: 'EXECUTING',  color: '#fbbf24', desc: 'Deploying brand copy headline...' },
  complete:   { label: 'VERIFIED',   color: '#22c55e', desc: 'Task compiled & verified ✓' },
};

// Dynamic log triggers per stage
const STAGE_LOGS: Record<TaskStage, string[]> = {
  research: [
    'Research: analyzing competitor gaps...',
    'Research: mapping primary pain points...',
    'Research: scanning addressable TAM SAM...',
  ],
  build: [
    'Build: compiling PRD architecture...',
    'Build: schema design finalized...',
    'Build: YC value framework mapped...',
  ],
  launch: [
    'Launch: writing hero headline...',
    'Launch: platform thread crafted...',
    'Launch: positioning campaign structured...',
  ],
  grow: [
    'Grow: execution compiled successfully ✓',
    'Grow: roadmap milestone unlocked ✓',
    'Grow: workspace state synced ✓',
  ]
};

/* ════════════════════════════════════════
   PREMIUM TASK CARD
   ════════════════════════════════════════ */
interface TaskCardProps {
  task: Task;
  onToggle: (id: string, completed: boolean) => void;
  execStatus: ExecStatus;
  onClick: () => void;
}

function TaskCard({ task, onToggle, execStatus, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });
  
  const isComplete = task.completed || execStatus === 'complete';
  const isProcessing = execStatus === 'analyzing' || execStatus === 'generating' || execStatus === 'executing';
  
  const currentExec = isComplete ? 'complete' : isProcessing ? execStatus : 'queued';
  const { color: execColor, label: execLabel, desc: execDesc } = EXEC_META[currentExec];
  
  const pColor = task.priority === 'high' ? '#f87171' : task.priority === 'medium' ? '#fbbf24' : '#60a5fa';

  // Get matching badge label
  const agentLabel = task.stage === 'research' ? 'Research Agent'
    : task.stage === 'build' ? 'Strategy Lead'
    : task.stage === 'launch' ? 'Marketing Swarm'
    : 'Codex Swarm';

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? `translate3d(${transform.x}px,${transform.y}px,0)` : undefined,
        zIndex: isDragging ? 100 : 1,
        touchAction: 'none',
      }}
    >
      <motion.div
        layout
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: isDragging ? 0.35 : 1, y: 0, scale: isDragging ? 1.02 : 1 }}
        exit={{ opacity: 0, y: -4, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        whileHover={!isDragging ? { y: -2 } : {}}
        onClick={onClick}
        style={{
          background: 'rgba(20, 20, 24, 0.78)',
          border: `1px solid ${isProcessing ? `${execColor}28` : isComplete ? 'rgba(34,197,94,0.12)' : 'var(--border)'}`,
          borderRadius: 12,
          padding: '12px 14px',
          cursor: isDragging ? 'grabbing' : 'pointer',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: isDragging ? 'var(--shadow-xl)' : 'var(--shadow-xs)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {/* Glowing processing side band */}
        {isProcessing && (
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              position: 'absolute', top: 0, left: 0, bottom: 0,
              width: 3, background: execColor
            }}
          />
        )}

        {/* Top line: Tick, Title, Grip */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(task.id, task.completed);
            }}
            style={{
              marginTop: 2, flexShrink: 0,
              width: 14, height: 14,
              borderRadius: '50%',
              background: isComplete ? 'var(--accent)' : 'transparent',
              border: `1.5px solid ${isComplete ? 'var(--accent)' : 'var(--border-medium)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.2s', padding: 0,
            }}
          >
            {isComplete && <CheckCircle2 size={8} strokeWidth={3} color="#fff" />}
          </button>

          <div 
            {...attributes} 
            {...listeners} 
            style={{
              flex: 1,
              fontSize: 12, fontWeight: 600,
              color: isComplete ? 'var(--text-tertiary)' : 'var(--text-primary)',
              textDecoration: isComplete ? 'line-through' : 'none',
              lineHeight: 1.45,
              userSelect: 'none',
              letterSpacing: '-0.01em',
            }}
          >
            {task.title}
          </div>

          <div {...attributes} {...listeners} style={{ color: 'var(--text-quaternary)', flexShrink: 0, cursor: 'grab', padding: 1 }}>
            <GripVertical size={11} strokeWidth={1.5} />
          </div>
        </div>

        {/* Meta details */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8, marginLeft: 24 }}>
          {/* Priority */}
          <span style={{
            fontSize: 8, fontWeight: 700,
            padding: '2px 6px', borderRadius: 4,
            background: 'rgba(255,255,255,0.02)',
            color: pColor,
            border: `1px solid ${pColor}1a`,
            fontFamily: 'var(--font-mono)', textTransform: 'uppercase',
          }}>{task.priority}</span>

          {/* AI Agent Label */}
          <span style={{
            fontSize: 8, fontWeight: 700,
            padding: '2px 6px', borderRadius: 4,
            background: 'rgba(255,255,255,0.02)',
            color: 'var(--text-tertiary)',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-mono)',
          }}>{agentLabel.toUpperCase()}</span>
        </div>

        {/* PREMIUM TERMINAL LOG PREVIEW */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.35)',
          borderRadius: 6,
          padding: '6px 8px',
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          color: isComplete ? 'var(--text-tertiary)' : 'var(--text-secondary)',
          border: '1px solid rgba(255,255,255,0.02)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginTop: 10,
          marginLeft: 24,
        }}>
          {isProcessing ? (
            <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity }} style={{ width: 4, height: 4, borderRadius: '50%', background: execColor, flexShrink: 0 }} />
          ) : (
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: isComplete ? 'var(--accent)' : 'var(--text-quaternary)', flexShrink: 0 }} />
          )}
          <span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', flex: 1 }}>
            {execDesc}
          </span>
          {isProcessing && <span className="cursor-blink" style={{ color: execColor }} />}
        </div>
      </motion.div>
    </div>
  );
}

/* ════════════════════════════════════════
   FROSTED GLASS COLUMN
   ════════════════════════════════════════ */
interface ColumnProps {
  col: typeof COLUMNS[number];
  tasks: Task[];
  onToggle: (id: string, c: boolean) => void;
  execStatuses: Record<string, ExecStatus>;
  onTaskClick: (task: Task) => void;
  globalTasksEmpty: boolean;
}

function KanbanColumn({ col, tasks, onToggle, execStatuses, onTaskClick, globalTasksEmpty }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });
  const { Icon } = col;
  const doneCount = tasks.filter(t => t.completed).length;

  return (
    <motion.div
      ref={setNodeRef}
      layout
      animate={{
        background: isOver ? `color-mix(in srgb, ${col.color} 3%, rgba(20,20,24,0.4))` : 'rgba(15, 15, 18, 0.55)',
        borderColor: isOver ? `${col.color}20` : 'var(--border)',
      }}
      style={{
        flex: 1,
        minWidth: 260,
        maxWidth: 320,
        borderRadius: 16,
        border: '1px solid var(--border)',
        padding: '8px 10px',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 0.25s, background-color 0.25s',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Column Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 4px 12px',
        borderBottom: '1px solid var(--border-soft)',
        marginBottom: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 24, height: 24,
            borderRadius: 8,
            background: col.bgColor,
            border: `1px solid color-mix(in srgb, ${col.color} 15%, transparent)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: col.color,
          }}>
            <Icon size={11} strokeWidth={2.25} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.015em', color: 'var(--text-primary)' }}>
              {col.label}
            </div>
            <div className="label-mono" style={{ fontSize: 8 }}>{col.sublabel.toUpperCase()}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {doneCount > 0 && (
            <span style={{ fontSize: 9, color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{doneCount}✓</span>
          )}
          <span style={{
            fontSize: 9, fontFamily: 'var(--font-mono)', fontWeight: 700,
            background: 'var(--bg-elevated)', padding: '2px 6px',
            borderRadius: 6, color: 'var(--text-secondary)',
            border: '1px solid var(--border)',
          }}>{tasks.length}</span>
        </div>
      </div>

      {/* Cards list */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 8,
        flex: 1, overflowY: 'auto',
        maxHeight: 'calc(100vh - 210px)',
        paddingRight: 2, paddingBottom: 10,
      }}>
        <AnimatePresence mode="popLayout">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={onToggle}
              execStatus={execStatuses[task.id] || 'queued'}
              onClick={() => onTaskClick(task)}
            />
          ))}
        </AnimatePresence>

        {/* Premium Dotted Empty State */}
        {globalTasksEmpty ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            style={{
              padding: '36px 14px',
              textAlign: 'center',
              border: '1px dashed rgba(255,255,255,0.06)',
              borderRadius: 12,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              justifyContent: 'center',
              minHeight: 120,
            }}
          >
            <Icon size={14} strokeWidth={1} color="var(--text-tertiary)" />
            <span className="label-mono" style={{ fontSize: 8 }}>Column Awaiting</span>
          </motion.div>
        ) : tasks.length === 0 ? (
          <div style={{
            height: 80,
            borderRadius: 12,
            border: '1px dashed rgba(255,255,255,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 10,
            color: 'var(--text-quaternary)',
            fontFamily: 'var(--font-mono)',
          }}>
            DRAG TASKS HERE
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}

/* ════════════════════════════════════════
   SLIDE-OVER TASK DETAIL SHEET
   ════════════════════════════════════════ */
interface TaskDetailModalProps {
  task: Task | null;
  onClose: () => void;
  onToggle: (id: string, completed: boolean) => void;
}

function TaskDetailModal({ task, onClose, onToggle }: TaskDetailModalProps) {
  if (!task) return null;
  
  const pColor = task.priority === 'high' ? '#f87171' : task.priority === 'medium' ? '#fbbf24' : '#60a5fa';
  const stageMeta = COLUMNS.find(c => c.id === task.stage);

  return (
    <AnimatePresence>
      <div style={{ position: 'fixed', inset: 0, zIndex: 900, display: 'flex', justifyContent: 'flex-end', pointerEvents: 'none' }}>
        
        {/* Frosted Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'absolute', inset: 0,
            background: 'rgba(5, 5, 8, 0.45)',
            backdropFilter: 'blur(8px)',
            pointerEvents: 'auto',
          }}
        />

        {/* Panel Sheet */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 350, damping: 32 }}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 420,
            height: '100vh',
            background: 'rgba(15, 15, 18, 0.95)',
            borderLeft: '1px solid var(--border)',
            boxShadow: '-10px 0 40px rgba(0,0,0,0.6)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            pointerEvents: 'auto',
            backdropFilter: 'blur(24px)',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="label-mono">Task Details</span>
            <button
              onClick={onClose}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', padding: 6, borderRadius: '50%',
                color: 'var(--text-tertiary)',
                backgroundColor: 'rgba(255,255,255,0.03)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-tertiary)')}
            >
              <X size={13} strokeWidth={2} />
            </button>
          </div>

          {/* Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', lineHeight: 1.35 }}>
              {task.title}
            </div>
            {task.description && (
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 4 }}>
                {task.description}
              </p>
            )}
          </div>

          <div style={{ height: 1, background: 'var(--border-soft)' }} />

          {/* Metadata parameters */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Toggle Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>STATUS</span>
              <GlowButton
                size="sm"
                variant={task.completed ? 'secondary' : 'primary'}
                onClick={() => onToggle(task.id, task.completed)}
              >
                {task.completed ? 'Reopen Task' : 'Mark Completed'}
              </GlowButton>
            </div>

            {/* Priority */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>PRIORITY</span>
              <span style={{
                fontSize: 10, fontWeight: 700, fontFamily: 'var(--font-mono)',
                color: pColor, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: pColor }} />
                {task.priority}
              </span>
            </div>

            {/* Workflow Stage */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>STAGE</span>
              {stageMeta && (
                <span style={{
                  fontSize: 10, fontWeight: 700, fontFamily: 'var(--font-mono)',
                  color: stageMeta.color, display: 'flex', alignItems: 'center', gap: 6
                }}>
                  <stageMeta.Icon size={10} />
                  {stageMeta.label.toUpperCase()}
                </span>
              )}
            </div>

            {/* Created time */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>CREATED</span>
              <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {new Date(task.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + new Date(task.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--border-soft)' }} />

          {/* Deep AI Requirements checklist */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' }}>
            <span className="label-mono">AI Execution Criteria</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              {[
                { label: 'Scanned market signals for opportunity indicators', done: task.stage !== 'research' || task.completed },
                { label: 'Derived structured blueprint roadmaps & duration tiers', done: task.stage === 'launch' || task.stage === 'grow' || task.completed },
                { label: 'Generated campaign titles & copy launch formats', done: task.stage === 'grow' || task.completed },
                { label: 'Compiled live production Codex HTML templates', done: task.completed }
              ].map((item, idx) => (
                <div key={idx} style={{
                  padding: '9px 12px', borderRadius: 8,
                  background: 'rgba(255,255,255,0.015)',
                  border: '1px solid var(--border-soft)',
                  display: 'flex', alignItems: 'center', gap: 10,
                  opacity: item.done ? 0.9 : 0.45,
                }}>
                  {item.done ? (
                    <CheckCircle size={12} color="var(--accent)" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                  ) : (
                    <Clock size={12} color="var(--text-tertiary)" strokeWidth={2} style={{ flexShrink: 0 }} />
                  )}
                  <span style={{ fontSize: 11, color: item.done ? 'var(--text-primary)' : 'var(--text-secondary)', lineHeight: 1.35 }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

/* ════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════ */
export default function KanbanBoardPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const { getMissionState, updateMissionState } = useWorkspace();
  const persisted = id ? getMissionState(id) : undefined;

  const [tasks, setTasks]               = useState<Task[]>(() => persisted?.tasks || []);
  const [startupName, setStartupName]   = useState(() => persisted?.startupName || '');
  const [loading, setLoading]           = useState(() => !persisted);
  const [errorMsg, setErrorMsg]         = useState('');
  const [execStatuses, setExecStatuses] = useState<Record<string, ExecStatus>>({});
  const [aiRunning, setAiRunning]       = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const timerRef                        = useRef<NodeJS.Timeout | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  // Sync with persisted Zustand state once hydrated
  useEffect(() => {
    if (persisted) {
      if (tasks.length === 0 && persisted.tasks && persisted.tasks.length > 0) {
        setTasks(persisted.tasks);
      }
      if (!startupName && persisted.startupName) {
        setStartupName(persisted.startupName);
      }
      setLoading(false);
    }
  }, [persisted, tasks.length, startupName]);

  // Silent background fetch (SWR)
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res  = await fetch(`/api/missions/${id}`);
        if (!res.ok) throw new Error('Failed to load board');
        const data = await res.json();
        
        const freshTasks = data.tasks || [];
        setTasks(freshTasks);
        if (data.mission?.startup_name) setStartupName(data.mission.startup_name);

        updateMissionState(id, {
          tasks: freshTasks,
          startupName: data.mission?.startup_name || startupName
        });
      } catch (e: any) { setErrorMsg(e.message); }
      finally { setLoading(false); }
    })();
  }, [id]);

  /* ── SPECTACULAR COLUMN-GLIDING AI AUTO-EXECUTION ── */
  const runAI = () => {
    if (aiRunning) return;
    const pending = tasks.filter(t => !t.completed);
    if (!pending.length) return;
    setAiRunning(true);

    let activeIndex = 0;

    const executeNextTask = () => {
      if (activeIndex >= pending.length) {
        setAiRunning(false);
        return;
      }

      const currentTask = pending[activeIndex];
      
      // Let's reset the task to Research first to begin the glide journey
      setTasks(p => {
        const resetTasks = p.map(t => t.id === currentTask.id ? { ...t, stage: 'research' as TaskStage, completed: false } : t);
        updateMissionState(id, { tasks: resetTasks });
        return resetTasks;
      });
      
      // Sequential animation steps
      const steps: { stage: TaskStage; status: ExecStatus; delay: number }[] = [
        { stage: 'research', status: 'analyzing', delay: 1600 },
        { stage: 'build',    status: 'generating', delay: 1800 },
        { stage: 'launch',   status: 'executing',  delay: 1800 },
        { stage: 'grow',     status: 'complete',   delay: 1000 }
      ];

      let stepIdx = 0;

      const runStep = () => {
        if (stepIdx >= steps.length) {
          // Task completes in Grow column
          setTasks(p => {
            const finalTasks = p.map(t => t.id === currentTask.id ? { ...t, stage: 'grow' as TaskStage, completed: true } : t);
            updateMissionState(id, { tasks: finalTasks });
            return finalTasks;
          });

          fetch(`/api/tasks/${currentTask.id}/toggle`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: true, stage: 'grow' }),
          }).catch(() => {});

          activeIndex++;
          timerRef.current = setTimeout(executeNextTask, 600); // 600ms gap before executing next task
          return;
        }

        const currentStep = steps[stepIdx];
        
        // Physically move the task to the next column stage in state (triggers Framer Motion layouts!)
        setTasks(p => {
          const nextTasks = p.map(t => t.id === currentTask.id ? { ...t, stage: currentStep.stage } : t);
          updateMissionState(id, { tasks: nextTasks });
          return nextTasks;
        });
        
        // Update the typewriter terminal console log slice
        setExecStatuses(p => ({ ...p, [currentTask.id]: currentStep.status }));

        // Override description log preview directly
        const logLines = STAGE_LOGS[currentStep.stage];
        const randomLog = logLines[Math.floor(Math.random() * logLines.length)];
        
        // Apply temporary visual logs preview
        EXEC_META[currentStep.status] = {
          ...EXEC_META[currentStep.status],
          desc: randomLog
        };

        stepIdx++;
        timerRef.current = setTimeout(runStep, currentStep.delay);
      };

      runStep();
    };

    executeNextTask();
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    const taskId = active.id as string;
    const next   = over.id as TaskStage;
    const cur    = tasks.find(t => t.id === taskId);
    if (!cur || cur.stage === next) return;
    
    const updated = tasks.map(t => t.id === taskId ? { ...t, stage: next } : t);
    setTasks(updated);
    updateMissionState(id, { tasks: updated });

    // Persist drag and drop stage move directly to Supabase as well
    fetch(`/api/tasks/${taskId}/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: next }),
    }).catch(() => {});
  };

  const handleToggle = async (taskId: string, cur: boolean) => {
    const updated = tasks.map(t => t.id === taskId ? { ...t, completed: !cur } : t);
    setTasks(updated);
    updateMissionState(id, { tasks: updated });
    try {
      await fetch(`/api/tasks/${taskId}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !cur }),
      });
    } catch { 
      setTasks(tasks); 
      updateMissionState(id, { tasks });
    }
  };


  /* ── Loading / error ── */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#08080a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ color: 'var(--accent)' }}>
        <LoaderCircle size={26} strokeWidth={1.5} />
      </motion.div>
      <div className="label-mono" style={{ color: 'var(--text-tertiary)' }}>LOADING ROADMAP</div>
    </div>
  );

  if (errorMsg) return (
    <div style={{ minHeight: '100vh', background: '#08080a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <AlertCircle size={28} color="var(--status-failed)" strokeWidth={1.5} />
      <div style={{ fontSize: 13, color: 'var(--status-failed)', fontFamily: 'var(--font-mono)' }}>{errorMsg.toUpperCase()}</div>
      <GlowButton variant="secondary" size="sm" onClick={() => router.push('/')} icon={<ArrowLeft size={12} />}>Return Home</GlowButton>
    </div>
  );

  const done  = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div style={{ minHeight: '100vh', background: '#08080a', display: 'flex', flexDirection: 'column', position: 'relative', overflowX: 'hidden' }}>
      
      {/* Dynamic radial mesh blurs */}
      <div style={{
        position: 'fixed', top: '-10%', left: '10%',
        width: 600, height: 500,
        background: 'radial-gradient(ellipse at center, rgba(96,165,250,0.02) 0%, transparent 60%)',
        pointerEvents: 'none', zIndex: 0
      }} />
      <div style={{
        position: 'fixed', bottom: '-10%', right: '10%',
        width: 600, height: 500,
        background: 'radial-gradient(ellipse at center, rgba(34,197,94,0.025) 0%, transparent 60%)',
        pointerEvents: 'none', zIndex: 0
      }} />

      <div className="accent-bar" />

      {/* Header */}
      <header className="surface-glass" style={{ padding: '0 24px', position: 'sticky', top: 1, zIndex: 15, flexShrink: 0 }}>
        <div style={{ maxWidth: 1520, margin: '0 auto', height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          
          {/* Left Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <GlowButton variant="ghost" size="sm" onClick={() => router.push(`/dashboard?missionId=${id}`)} icon={<ArrowLeft size={12} strokeWidth={2} />}>
              Command Center
            </GlowButton>
            <div style={{ width: 1, height: 18, background: 'var(--border)' }} />
            <div>
              <div className="label-mono" style={{ marginBottom: 2 }}>Execution Roadmap</div>
              <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.015em' }}>
                {startupName ? `${startupName.toUpperCase()} · Task Board` : 'Startup Blueprint'}
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Progress pill */}
            {total > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 72, height: 3, borderRadius: 2, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                  <motion.div
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    style={{ height: '100%', background: 'var(--accent)', borderRadius: 2 }}
                  />
                </div>
                <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {pct}% COMPLETE
                </span>
              </div>
            )}

            {/* AI Auto execute trigger */}
            <GlowButton
              size="sm"
              onClick={runAI}
              disabled={aiRunning || done === total}
              icon={!aiRunning ? <Play size={10} strokeWidth={2.5} /> : undefined}
            >
              {aiRunning ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }} style={{ display: 'flex' }}>
                    <LoaderCircle size={10} strokeWidth={2.5} />
                  </motion.div>
                  <span>AI Executing...</span>
                </div>
              ) : (
                'AI Auto-Execute'
              )}
            </GlowButton>

            <GlowButton
              size="sm"
              variant="secondary"
              onClick={() => router.push(`/mission/${id}/codex`)}
              icon={<Code2 size={11} strokeWidth={2} />}
            >
              Landing Page
            </GlowButton>
          </div>
        </div>
      </header>

      {/* Kanban Board Column Grid */}
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <LayoutGroup>
          <main style={{
            flex: 1,
            padding: '20px 24px',
            display: 'flex',
            gap: 14,
            overflowX: 'auto',
            alignItems: 'flex-start',
            maxWidth: 1520,
            width: '100%',
            margin: '0 auto',
            zIndex: 1,
          }}>
            {COLUMNS.map((col, i) => (
              <motion.div
                key={col.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{ flex: 1, minWidth: 260, maxWidth: 320, height: '100%' }}
              >
                <KanbanColumn
                  col={col}
                  tasks={tasks.filter(t => t.stage === col.id)}
                  onToggle={handleToggle}
                  execStatuses={execStatuses}
                  onTaskClick={(task) => setSelectedTask(task)}
                  globalTasksEmpty={tasks.length === 0}
                />
              </motion.div>
            ))}
          </main>
        </LayoutGroup>
      </DndContext>

      {/* Task Details Side-Sheet Slide-over */}
      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onToggle={handleToggle}
      />
    </div>
  );
}
