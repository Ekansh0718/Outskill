export type AgentType = 'research' | 'strategy' | 'marketing' | 'docs' | 'codex';

export type MissionStatus = 'pending' | 'running' | 'complete' | 'failed';

export type AgentStatus = 'waiting' | 'running' | 'complete' | 'failed';

export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskStage = 'research' | 'build' | 'launch' | 'grow';

export interface Mission {
  id: string;
  goal: string;
  status: MissionStatus;
  startup_name?: string;
  created_at: string;
  updated_at: string;
}

export interface AgentOutput {
  id: string;
  mission_id: string;
  agent_type: AgentType;
  content: Record<string, unknown>;
  raw_text?: string;
  created_at: string;
}

export interface Task {
  id: string;
  mission_id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  stage: TaskStage;
  completed: boolean;
  created_at: string;
}

export interface StartupMemory {
  id: string;
  mission_id: string;
  startup_name?: string;
  target_audience?: string;
  value_proposition?: string;
  market_size?: string;
  pricing_model?: string;
  context: Record<string, unknown>;
}

export interface ResearchOutput {
  market_size: string;
  target_audience: {
    primary: string;
    demographics: string;
    pain_points: string[];
  };
  competitors: Array<{
    name: string;
    strength: string;
    weakness: string;
  }>;
  opportunity: string;
  key_insights: string[];
  startup_name_suggestion: string;
}

export interface StrategyOutput {
  startup_name: string;
  value_proposition: string;
  phases: Array<{
    name: string;
    duration: string;
    goals: string[];
    key_milestones: string[];
  }>;
  pricing_model: {
    type: string;
    tiers: Array<{
      name: string;
      price: string;
      features: string[];
    }>;
  };
  go_to_market: {
    primary_channel: string;
    strategy: string;
    first_90_days: string[];
  };
}

export interface MarketingOutput {
  tagline: string;
  hero_headline: string;
  hero_subheadline: string;
  value_props: Array<{
    title: string;
    description: string;
  }>;
  launch_posts: Array<{
    platform: string;
    content: string;
  }>;
  campaign_ideas: string[];
}

export interface DocsOutput {
  product_overview: string;
  problem_statement: string;
  solution: string;
  user_stories: Array<{
    as_a: string;
    i_want: string;
    so_that: string;
  }>;
  mvp_features: Array<{
    name: string;
    priority: string;
    description: string;
  }>;
  tech_requirements: string[];
}

export interface CodexOutput {
  html: string;
  description: string;
}

export interface SSEEvent {
  type: 'agent_start' | 'agent_complete' | 'agent_error' | 'tasks_generated' | 'mission_complete' | 'error';
  agent?: AgentType;
  data?: unknown;
  message?: string;
}
