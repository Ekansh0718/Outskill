import { openai } from '../openai';
import { ResearchOutput, StrategyOutput } from '../../types';

export async function runStrategyAgent(
  goal: string,
  research: ResearchOutput
): Promise<StrategyOutput> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are Orbiton's Strategy Agent — a startup strategist with Y Combinator-level expertise.
Given research findings, create a detailed execution strategy. Return ONLY valid JSON:
{
  "startup_name": "string",
  "value_proposition": "string (one punchy sentence)",
  "phases": [
    {
      "name": "string (e.g. 'Validate')",
      "duration": "string (e.g. 'Month 1-2')",
      "goals": ["string", "string"],
      "key_milestones": ["string", "string"]
    }
  ],
  "pricing_model": {
    "type": "string (e.g. 'Freemium SaaS')",
    "tiers": [
      { "name": "string", "price": "string", "features": ["string", "string"] }
    ]
  },
  "go_to_market": {
    "primary_channel": "string",
    "strategy": "string (2-3 sentences)",
    "first_90_days": ["string", "string", "string", "string"]
  }
}
Create 3 phases. Create 3 pricing tiers. Be concrete and actionable.`
      },
      {
        role: 'user',
        content: `Startup idea: ${goal}\n\nResearch findings:\n${JSON.stringify(research, null, 2)}`
      }
    ]
  });

  return JSON.parse(completion.choices[0].message.content!) as StrategyOutput;
}
