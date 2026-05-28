import { openai } from '../openai';
import { ResearchOutput, StrategyOutput, DocsOutput } from '../../types';

export async function runDocsAgent(
  goal: string,
  research: ResearchOutput,
  strategy: StrategyOutput
): Promise<DocsOutput> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are Orbiton's Documentation Agent — an expert technical product manager.
Create a concise PRD (Product Requirements Document). Return ONLY valid JSON:
{
  "product_overview": "string (2-3 sentences)",
  "problem_statement": "string (2-3 sentences)",
  "solution": "string (2-3 sentences)",
  "user_stories": [
    { "as_a": "string", "i_want": "string", "so_that": "string" },
    { "as_a": "string", "i_want": "string", "so_that": "string" },
    { "as_a": "string", "i_want": "string", "so_that": "string" }
  ],
  "mvp_features": [
    { "name": "string", "priority": "P0", "description": "string" },
    { "name": "string", "priority": "P0", "description": "string" },
    { "name": "string", "priority": "P1", "description": "string" },
    { "name": "string", "priority": "P1", "description": "string" },
    { "name": "string", "priority": "P2", "description": "string" }
  ],
  "tech_requirements": ["string", "string", "string", "string"]
}
Be technical and specific. This is for engineers to read.`
      },
      {
        role: 'user',
        content: `Startup: ${strategy.startup_name}\nGoal: ${goal}\nResearch: ${JSON.stringify(research, null, 2)}\nStrategy: ${JSON.stringify(strategy, null, 2)}`
      }
    ]
  });

  return JSON.parse(completion.choices[0].message.content!) as DocsOutput;
}
