import { openai } from '../openai';
import { ResearchOutput, StrategyOutput, MarketingOutput } from '../../types';

export async function runMarketingAgent(
  goal: string,
  research: ResearchOutput,
  strategy: StrategyOutput
): Promise<MarketingOutput> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are Orbiton's Marketing Agent — a world-class startup marketer and copywriter.
Create compelling launch marketing. Return ONLY valid JSON:
{
  "tagline": "string (5-8 words, punchy)",
  "hero_headline": "string (compelling, benefit-focused, max 10 words)",
  "hero_subheadline": "string (1-2 sentences explaining the value)",
  "value_props": [
    { "title": "string", "description": "string (1 sentence)" },
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" }
  ],
  "launch_posts": [
    { "platform": "Twitter/X", "content": "string (tweet-length, no hashtag spam)" },
    { "platform": "LinkedIn", "content": "string (professional, 3-4 paragraphs)" },
    { "platform": "Product Hunt", "content": "string (tagline + description)" }
  ],
  "campaign_ideas": ["string", "string", "string"]
}
Write copy that is bold, specific, and avoids generic AI startup clichés.`
      },
      {
        role: 'user',
        content: `Startup: ${strategy.startup_name}\nGoal: ${goal}\nAudience: ${research.target_audience.primary}\nValue prop: ${strategy.value_proposition}`
      }
    ]
  });

  return JSON.parse(completion.choices[0].message.content!) as MarketingOutput;
}
