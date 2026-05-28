import { openai } from '../openai';
import { ResearchOutput } from '../../types';

export async function runResearchAgent(goal: string): Promise<ResearchOutput> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are Orbiton's Research Agent — an elite startup market analyst. 
Analyze the given startup idea and return ONLY valid JSON with exactly this structure:
{
  "market_size": "string (e.g. '$4.2B by 2027')",
  "target_audience": {
    "primary": "string (1 sentence describing primary user)",
    "demographics": "string (age, role, context)",
    "pain_points": ["string", "string", "string"]
  },
  "competitors": [
    { "name": "string", "strength": "string", "weakness": "string" },
    { "name": "string", "strength": "string", "weakness": "string" },
    { "name": "string", "strength": "string", "weakness": "string" }
  ],
  "opportunity": "string (2-3 sentences on the gap in the market)",
  "key_insights": ["string", "string", "string", "string"],
  "startup_name_suggestion": "string (a catchy, memorable name)"
}
Be specific, data-informed, and actionable. Do not be generic.`
      },
      {
        role: 'user',
        content: `Analyze this startup idea: ${goal}`
      }
    ]
  });

  return JSON.parse(completion.choices[0].message.content!) as ResearchOutput;
}
