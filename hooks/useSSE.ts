'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { SSEEvent, AgentType, AgentStatus } from '@/types';
import { useWorkspace } from '@/context/WorkspaceContext';

export interface InitialWorkspaceState {
  agentStatuses?: Record<string, AgentStatus>;
  events?: SSEEvent[];
  tasks?: any[];
  isRunning?: boolean;
  isComplete?: boolean;
}

export function useMissionRunner(
  missionId: string | null,
  autoRun: boolean,
  initialData?: InitialWorkspaceState
) {
  const { getMissionState, updateMissionState } = useWorkspace();
  const persisted = missionId ? getMissionState(missionId) : undefined;

  const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>(() => {
    return persisted?.agentStatuses || initialData?.agentStatuses || {
      research: 'waiting', strategy: 'waiting', marketing: 'waiting',
      docs: 'waiting', codex: 'waiting'
    };
  });
  const [events, setEvents] = useState<SSEEvent[]>(() => persisted?.events || initialData?.events || []);
  const [tasks, setTasks] = useState<any[]>(() => persisted?.tasks || initialData?.tasks || []);
  const [isRunning, setIsRunning] = useState(() => persisted?.isRunning ?? initialData?.isRunning ?? false);
  const [isComplete, setIsComplete] = useState(() => persisted?.isComplete ?? initialData?.isComplete ?? false);
  const hasStarted = useRef(false);

  // Sync state if initialData changes (e.g. after fetch finishes)
  useEffect(() => {
    if (initialData && missionId) {
      const persistedState = getMissionState(missionId);
      const mergedStatuses = persistedState?.agentStatuses || initialData.agentStatuses || {
        research: 'waiting', strategy: 'waiting', marketing: 'waiting',
        docs: 'waiting', codex: 'waiting'
      };
      const mergedEvents = persistedState?.events?.length ? persistedState.events : initialData.events || [];
      const mergedTasks = initialData.tasks?.length ? initialData.tasks : persistedState?.tasks || [];
      const mergedRunning = persistedState?.isRunning ?? initialData.isRunning ?? false;
      const mergedComplete = persistedState?.isComplete ?? initialData.isComplete ?? false;

      setAgentStatuses(mergedStatuses);
      setEvents(mergedEvents);
      setTasks(mergedTasks);
      setIsRunning(mergedRunning);
      setIsComplete(mergedComplete);

      updateMissionState(missionId, {
        agentStatuses: mergedStatuses,
        events: mergedEvents,
        tasks: mergedTasks,
        isRunning: mergedRunning,
        isComplete: mergedComplete
      });
    }
  }, [initialData, missionId]);

  // Sync with persisted Zustand state once hydrated
  useEffect(() => {
    if (persisted) {
      if (Object.values(agentStatuses).every(status => status === 'waiting') && persisted.agentStatuses) {
        setAgentStatuses(persisted.agentStatuses);
      }
      if (events.length === 0 && persisted.events && persisted.events.length > 0) {
        setEvents(persisted.events);
      }
      if (tasks.length === 0 && persisted.tasks && persisted.tasks.length > 0) {
        setTasks(persisted.tasks);
      }
      if (!isRunning && persisted.isRunning) {
        setIsRunning(persisted.isRunning);
      }
      if (!isComplete && persisted.isComplete) {
        setIsComplete(persisted.isComplete);
      }
    }
  }, [persisted]);

  // Sync state changes back to centralized store
  useEffect(() => {
    if (missionId) {
      updateMissionState(missionId, {
        agentStatuses,
        events,
        tasks,
        isRunning,
        isComplete
      });
    }
  }, [missionId, agentStatuses, events, tasks, isRunning, isComplete]);

  const startExecution = useCallback(async () => {
    if (!missionId || hasStarted.current) return;
    hasStarted.current = true;
    setIsRunning(true);

    try {
      const response = await fetch(`/api/missions/${missionId}/run`, { method: 'POST' });
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));

              if (event.type === 'agent_start' && event.agent) {
                setAgentStatuses(prev => ({ ...prev, [event.agent]: 'running' }));
              }
              if (event.type === 'agent_complete' && event.agent) {
                setAgentStatuses(prev => ({ ...prev, [event.agent]: 'complete' }));
                setEvents(prev => {
                  // Avoid duplicate event entries in feed if reconnecting
                  const exists = prev.some(e => e.agent === event.agent && e.type === event.type);
                  if (exists) return prev;
                  return [...prev, event as SSEEvent];
                });
              }
              if (event.type === 'agent_error' && event.agent) {
                setAgentStatuses(prev => ({ ...prev, [event.agent]: 'failed' }));
              }
              if (event.type === 'tasks_generated') {
                setTasks(event.tasks || []);
              }
              if (event.type === 'mission_complete') {
                setIsRunning(false);
                setIsComplete(true);
              }
              if (event.type === 'error') {
                setIsRunning(false);
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      console.error('SSE connection error:', err);
      setIsRunning(false);
    }
  }, [missionId]);

  useEffect(() => {
    if (missionId && autoRun) {
      startExecution();
    }
  }, [missionId, autoRun, startExecution]);

  return { agentStatuses, events, tasks, setTasks, isRunning, isComplete, startExecution };
}

