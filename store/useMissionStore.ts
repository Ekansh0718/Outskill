'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AgentStatus, SSEEvent, Task } from '@/types';

export interface MissionState {
  missionId: string;
  startupName: string;
  agentStatuses: Record<string, AgentStatus>;
  events: SSEEvent[];
  tasks: Task[];
  isRunning: boolean;
  isComplete: boolean;
  selectedAgent: string | null;
  lastUpdated: string;
}

export interface RecentMission {
  id: string;
  startupName: string;
  goal: string;
  date: string;
}

interface MissionStore {
  missions: Record<string, MissionState>;
  recentMissions: RecentMission[];
  getMissionState: (missionId: string) => MissionState | undefined;
  updateMissionState: (missionId: string, updates: Partial<MissionState>) => void;
  addRecentMission: (id: string, startupName: string, goal: string) => void;
  removeRecentMission: (id: string) => void;
}

export const useMissionStore = create<MissionStore>()(
  persist(
    (set, get) => ({
      missions: {},
      recentMissions: [],

      getMissionState: (missionId) => {
        return get().missions[missionId];
      },

      updateMissionState: (missionId, updates) => {
        set((state) => {
          const current = state.missions[missionId] || {
            missionId,
            startupName: '',
            agentStatuses: {
              research: 'waiting', strategy: 'waiting', marketing: 'waiting',
              docs: 'waiting', codex: 'waiting'
            },
            events: [],
            tasks: [],
            isRunning: false,
            isComplete: false,
            selectedAgent: null,
            lastUpdated: new Date().toISOString()
          };

          const merged = {
            ...current,
            ...updates,
            lastUpdated: new Date().toISOString()
          };

          return {
            missions: {
              ...state.missions,
              [missionId]: merged
            }
          };
        });
      },

      addRecentMission: (id, startupName, goal) => {
        set((state) => {
          const filtered = state.recentMissions.filter(m => m.id !== id);
          const newMission: RecentMission = {
            id,
            startupName: startupName || 'New Startup',
            goal,
            date: new Date().toISOString()
          };
          const updated = [newMission, ...filtered].slice(0, 10);
          return { recentMissions: updated };
        });
      },

      removeRecentMission: (id) => {
        set((state) => ({
          recentMissions: state.recentMissions.filter(m => m.id !== id)
        }));
      }
    }),
    {
      name: 'orbiton-workspace-store',
    }
  )
);
