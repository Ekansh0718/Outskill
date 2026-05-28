export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { openai } from '@/lib/openai';

export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const missionId = params.id;

  try {
    const { action, customPrompt, currentHtml } = await req.json();

    // 1. Fetch mission assets
    const { data: mission } = await supabaseAdmin
      .from('missions')
      .select('*')
      .eq('id', missionId)
      .single();

    if (!mission) {
      return NextResponse.json({ error: 'Mission not found' }, { status: 404 });
    }

    const { data: outputs } = await supabaseAdmin
      .from('agent_outputs')
      .select('*')
      .eq('mission_id', missionId);

    const research = (outputs || []).find((o) => o.agent_type === 'research')?.content || {};
    const strategy = (outputs || []).find((o) => o.agent_type === 'strategy')?.content || {};
    const marketing = (outputs || []).find((o) => o.agent_type === 'marketing')?.content || {};

    const startupName = strategy.startup_name || mission.startup_name || 'Startup';
    const tagline = marketing.tagline || 'Next-generation AI Swarm';
    const heroHeadline = marketing.hero_headline || 'From idea to execution. Instantly.';
    const heroSubheadline = marketing.hero_subheadline || 'Type your startup idea and watch our autonomous agents execute it.';

    // 2. Intelligent prompt engineering
    let systemPrompt = `You are Orbiton's Codex Builder Agent — an elite principal frontend engineer.
Your task is to generate a COMPLETE, production-ready, ultra-premium HTML landing page for a startup.

Design & Quality Requirements:
- Single HTML file, fully self-contained (styles, animations, layouts inside one file).
- Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
- Use modern Lucide Icons via script CDN for sharp, high-end visuals:
  <script src="https://unpkg.com/lucide@latest"></script>
- Beautiful typography from Google Fonts: 'Space Grotesk' or 'Cabinet Grotesque' for headers, 'Inter' or 'Geist' for body.
- Design aesthetic should feel extremely premium, similar to Vercel, Linear, Stripe, Framer, and Apple.
- Use sophisticated color palettes: sleek dark mode (absolute graphite background #09090b, clean card surfaces #18181b, thin borders #27272a), harmonious gradients, transparent cards with backdrop blur.
- The page must be fully responsive (mobile, tablet, and desktop layout sizes).
- Interactive elements: simple CSS/Tailwind keyframe animations, sleek button transitions, hover lifts on cards.
- Layout sections:
  1. Header / Navigation: Clean minimal logo, simple links, elegant CTA button.
  2. Hero Section: Catchy typography, clean taglines, a primary action button, and a modern browser preview layout or glowing mock illustration.
  3. Feature Grid: At least 3 detailed feature cards with icons and clean captions.
  4. Interactive Pricing: 3 distinct pricing tiers (Free, Pro, Enterprise) with lists of included features.
  5. Social Proof / Testimonials: Luxury quote sections with user details.
  6. Final Call to Action (CTA) block.
  7. Minimal Footer.

- Return ONLY the raw HTML content. Do NOT wrap it in markdown code blocks (\`\`\`html). No explanations. Start immediately with <!DOCTYPE html> and end with </html>.`;

    let userPrompt = `
Generate the initial landing page for:
Startup Name: ${startupName}
Tagline: ${tagline}
Hero Headline: ${heroHeadline}
Hero Subheadline: ${heroSubheadline}
Value Proposition: ${strategy.value_proposition || ''}
Pricing Tiers:
${(strategy.pricing_model?.tiers || []).map((t: any) => `- ${t.name}: ${t.price} (${t.features.join(', ')})`).join('\n')}
Key Features:
${(marketing.value_props || []).map((v: any) => `- ${v.title}: ${v.description}`).join('\n')}
Target Audience: ${research.target_audience?.primary || ''}

Generate the complete, premium landing page now. Ensure all icons render properly using lucide.createIcons().`;

    // 3. Customize prompts based on actions
    if (action === 'improve') {
      systemPrompt += `\nYour specific focus is to drastically IMPROVE THE DESIGN. Add premium custom borders, sleek grid backgrounds, luxury drop-shadows, subtle ambient neon glows, and make it look like a world-class award-winning SaaS product.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nApply the elite design improvements to the HTML, maintaining the branding and content but massively enhancing the visual prestige.`;
    } else if (action === 'modernize') {
      systemPrompt += `\nYour specific focus is to MODERNIZE THE UI. Adopt an Apple-style minimalist layout, ultra-refined padding, pure thin borders, sophisticated gray typography scale, and premium hover effects.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nModernize the entire layout, borders, font-weights, and surfaces in the HTML to feel extremely premium.`;
    } else if (action === 'animations') {
      systemPrompt += `\nYour specific focus is to ADD RICH INTERACTIVE ANIMATIONS. Embed sleek custom CSS keyframe animations, floating elements, cursor tracking card highlights, smooth fade-in reveal triggers, and animated pulsing outlines.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nInject beautiful, premium scroll-reveals and custom Tailwind-based visual animations into the HTML.`;
    } else if (action === 'darkmode') {
      systemPrompt += `\nYour specific focus is to GENERATE A CINEMATIC DARK MODE. Craft a warm graphite dark palette (#09090b absolute background, #121214 cards, #1d1d20 borders) with beautiful soft glows, crisp off-white text (#f4f4f5), and harmonious muted green or emerald accents.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nRe-skin the HTML to have a high-end, luxurious dark theme design.`;
    } else if (action === 'mobile') {
      systemPrompt += `\nYour specific focus is to OPTIMIZE FOR MOBILE RESPONSIVENESS. Refine mobile column wrapping, decrease mobile padding sizes, ensure text wrapping is clean, navigation collapses elegantly, and touch targets are easy to click.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nOptimize the grid breakpoints, columns, navigation, and spacing inside the HTML for pixel-perfect mobile displays.`;
    } else if (action === 'regenerate_hero') {
      systemPrompt += `\nYour specific focus is to REGENERATE THE HERO SECTION. Design an absolutely spectacular hero layout, combining a breathtaking gradient heading, refined subheadlines, dynamic primary/secondary CTAs, and a sophisticated browser chrome mock container underneath.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nCompletely redesign and swap the hero section inside the HTML code with an industry-leading modern hero design.`;
    } else if (action === 'custom') {
      systemPrompt += `\nYour specific focus is to apply the custom edit instruction from the user precisely and professionally.`;
      userPrompt = `Based on the current landing page HTML code:\n\n${currentHtml || ''}\n\nUser Instruction: ${customPrompt}\n\nApply this change exactly inside the HTML code, keeping all other parts of the landing page untouched.`;
    }

    // 4. Initialize OpenAI streaming completion
    const responseStream = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      stream: true,
      max_tokens: 4000
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
              controller.enqueue(encoder.encode(content));
            }
          }
          controller.close();
        } catch (e) {
          controller.error(e);
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive'
      }
    });

  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
