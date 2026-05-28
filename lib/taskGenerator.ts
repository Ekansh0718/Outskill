import { openai } from './openai';
import { supabaseAdmin } from './supabase-server';
import { Task, ResearchOutput, StrategyOutput } from '../types';

export async function generateTasks(
  missionId: string,
  research: ResearchOutput,
  strategy: StrategyOutput
): Promise<Task[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are Orbiton's Task Generation Engine. Based on startup research and strategy, generate a prioritized, actionable task list.
Return ONLY valid JSON:
{
  "tasks": [
    {
      "title": "string (action-oriented, max 8 words)",
      "description": "string (1 sentence of context)",
      "priority": "high" | "medium" | "low",
      "stage": "research" | "build" | "launch" | "grow"
    }
  ]
}
Generate exactly 16 tasks distributed as:
- research: 3 tasks
- build: 6 tasks
- launch: 4 tasks
- grow: 3 tasks

Priority distribution: 4 high, 7 medium, 5 low.
Tasks must be specific to this startup, not generic. Start each task title with an action verb.`
      },
      {
        role: 'user',
        content: `Startup: ${research.startup_name_suggestion}\nAudience: ${research.target_audience.primary}\nStrategy phases: ${strategy.phases.map(p => p.name).join(', ')}\nGTM: ${strategy.go_to_market.strategy}`
      }
    ]
  });

  const { tasks } = JSON.parse(completion.choices[0].message.content!);

  const { data, error } = await supabaseAdmin
    .from('tasks')
    .insert(tasks.map((t: Omit<Task, 'id' | 'mission_id' | 'completed' | 'created_at'>) => ({
      ...t,
      mission_id: missionId,
      completed: false
    })))
    .select();

  if (error) throw error;
  return data;
}
