import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { openai } from '@/lib/openai';

export async function POST(req: NextRequest) {
  const { goal } = await req.json();

  if (!goal || goal.trim().length < 5) {
    return NextResponse.json({ error: 'Goal is required' }, { status: 400 });
  }

  // Create mission first
  const { data: mission, error: missionErr } = await supabaseAdmin
    .from('missions')
    .insert({ goal: goal.trim(), status: 'pending' })
    .select()
    .single();

  if (missionErr) return NextResponse.json({ error: missionErr.message }, { status: 500 });

  // Generate tasks immediately
  let generatedTasks = [];
  const cleanGoal = goal.trim();

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are Orbiton's Task Generation Engine. Based on the startup goal, generate a prioritized, actionable task list.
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
          content: `Startup Goal: ${cleanGoal}`
        }
      ]
    }, { timeout: 5000 });

    const parsed = JSON.parse(completion.choices[0].message.content!);
    generatedTasks = parsed.tasks || [];
  } catch (e) {
    console.warn('OpenAI task generation failed, falling back to static generation:', e);
  }

  // Fallback to static tasks if OpenAI failed or didn't generate enough tasks
  if (!generatedTasks || generatedTasks.length !== 16) {
    generatedTasks = [
      // Research
      {
        title: `Analyze competitor strategies for the space`,
        description: `Identify top 3 competitors and analyze their weaknesses and market gaps.`,
        priority: 'high',
        stage: 'research'
      },
      {
        title: `Map primary target audience pain points`,
        description: `Detail user persona demographics and core motivations for using the solution.`,
        priority: 'medium',
        stage: 'research'
      },
      {
        title: `Establish TAM and monetization framework`,
        description: `Calculate total addressable market size and evaluate optimal pricing structures.`,
        priority: 'low',
        stage: 'research'
      },
      // Build
      {
        title: `Draft Product Requirements Document (PRD)`,
        description: `Define core feature matrix, scope P0 requirements, and detail user stories.`,
        priority: 'high',
        stage: 'build'
      },
      {
        title: `Design high-fidelity component UI system`,
        description: `Create premium graphite style layout components with sleek Apple visual accents.`,
        priority: 'medium',
        stage: 'build'
      },
      {
        title: `Develop responsive Codex HTML structures`,
        description: `Compile clean HTML and Tailwind CSS structures for the landing page.`,
        priority: 'high',
        stage: 'build'
      },
      {
        title: `Integrate Zustand workspace persistence layers`,
        description: `Connect local storage rehydration to preserve state transitions across routes.`,
        priority: 'medium',
        stage: 'build'
      },
      {
        title: `Build secure Supabase relational endpoints`,
        description: `Configure backend routes to save mission progress and stage coordinates.`,
        priority: 'low',
        stage: 'build'
      },
      {
        title: `Implement Framer Motion micro-interactions`,
        description: `Add spring-based hover elevations and column-gliding state transitions.`,
        priority: 'low',
        stage: 'build'
      },
      // Launch
      {
        title: `Craft copy for product hero headlines`,
        description: `Formulate high-conversion hook statements and benefits aligned with the goal.`,
        priority: 'high',
        stage: 'launch'
      },
      {
        title: `Generate social launch outreach swarms`,
        description: `Draft targeted threads and platform announcements for ProductHunt and X.`,
        priority: 'medium',
        stage: 'launch'
      },
      {
        title: `Setup performance analytics & funnel tracking`,
        description: `Configure event triggers to monitor user conversions and scroll depth metrics.`,
        priority: 'medium',
        stage: 'launch'
      },
      {
        title: `Deploy production builds to Edge CDN`,
        description: `Package assets and distribute globally on Vercel networks with optimized headers.`,
        priority: 'low',
        stage: 'launch'
      },
      // Grow
      {
        title: `Establish virality loops & referral chains`,
        description: `Incentivize early promoters to invite peers via structured onboarding rewards.`,
        priority: 'high',
        stage: 'grow'
      },
      {
        title: `Analyze early feedback and behavior graphs`,
        description: `Inspect user session logs to identify feature friction and optimize UI layout.`,
        priority: 'medium',
        stage: 'grow'
      },
      {
        title: `Scale marketing acquisition campaigns`,
        description: `Allocate growth budget towards top-performing digital channels and partnerships.`,
        priority: 'low',
        stage: 'grow'
      }
    ];
  }

  // Insert into Supabase
  const { data: dbTasks, error: tasksErr } = await supabaseAdmin
    .from('tasks')
    .insert(generatedTasks.map((t: any) => ({
      ...t,
      mission_id: mission.id,
      completed: false
    })))
    .select();

  if (tasksErr) {
    console.error('Failed to save generated tasks to database:', tasksErr);
  }

  return NextResponse.json({ mission, tasks: dbTasks || [] });
}

