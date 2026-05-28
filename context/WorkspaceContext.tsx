'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AgentStatus, SSEEvent, Task } from '@/types';
import { useMissionStore } from '@/store/useMissionStore';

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

interface WorkspaceContextType {
  missions: Record<string, MissionState>;
  recentMissions: RecentMission[];
  getMissionState: (missionId: string) => MissionState | undefined;
  updateMissionState: (missionId: string, updates: Partial<MissionState>) => void;
  addRecentMission: (id: string, startupName: string, goal: string) => void;
  removeRecentMission: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const store = useMissionStore();
  const [mounted, setMounted] = useState(false);

  // Mount effect to ensure client-side state only renders after hydration to avoid mismatch warnings
  useEffect(() => {
    setMounted(true);
  }, []);

  const value = {
    missions: mounted ? store.missions : {},
    recentMissions: mounted ? store.recentMissions : [],
    getMissionState: store.getMissionState,
    updateMissionState: store.updateMissionState,
    addRecentMission: store.addRecentMission,
    removeRecentMission: store.removeRecentMission
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}

