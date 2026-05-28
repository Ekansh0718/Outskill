import { openai } from '../openai';
import { ResearchOutput, StrategyOutput, MarketingOutput, CodexOutput } from '../../types';

export async function runCodexAgent(
  goal: string,
  research: ResearchOutput,
  strategy: StrategyOutput,
  marketing: MarketingOutput
): Promise<CodexOutput> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are Orbiton's Codex Builder Agent — an elite frontend engineer.
Generate a COMPLETE, production-quality HTML landing page for a startup.

Requirements:
- Single HTML file, fully self-contained
- Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
- Dark theme: background #0a0a0f, text white/gray
- Sections: Hero, Problem, Solution, Features (3), Pricing (3 tiers), CTA, Footer
- Hero must have a gradient headline and a prominent CTA button
- Include smooth scroll behavior
- Fonts via Google Fonts: Space Grotesk for headings, Inter for body
- Mobile responsive
- Accent color: #39ff14 (neon green) for primary buttons and highlights
- Include a simple CSS animation on the hero section (floating/pulse effect)
- Return ONLY the complete HTML. No explanation. No markdown code blocks. Just raw HTML starting with <!DOCTYPE html>`
      },
      {
        role: 'user',
        content: `
Startup Name: ${strategy.startup_name}
Tagline: ${marketing.tagline}
Hero Headline: ${marketing.hero_headline}
Hero Subheadline: ${marketing.hero_subheadline}
Target Audience: ${research.target_audience.primary}
Value Proposition: ${strategy.value_proposition}
Pain Points: ${research.target_audience.pain_points.join(', ')}
Key Insights: ${research.key_insights.join(', ')}
Value Props:
${marketing.value_props.map(v => `- ${v.title}: ${v.description}`).join('\n')}
Pricing:
${strategy.pricing_model.tiers.map(t => `- ${t.name}: ${t.price} — ${t.features.join(', ')}`).join('\n')}

Generate the complete landing page HTML now.`
      }
    ],
    max_tokens: 4000
  });

  const html = completion.choices[0].message.content!;

  return {
    html,
    description: `Landing page for ${strategy.startup_name} — ${marketing.tagline}`
  };
}
