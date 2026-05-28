export const dynamic = 'force-dynamic';

import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { runResearchAgent } from '@/lib/agents/research';
import { runStrategyAgent } from '@/lib/agents/strategy';
import { runMarketingAgent } from '@/lib/agents/marketing';
import { runDocsAgent } from '@/lib/agents/docs';
import { runCodexAgent } from '@/lib/agents/codex';
import { generateTasks } from '@/lib/taskGenerator';

export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const missionId = params.id;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (type: string, data: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type, ...data })}\n\n`)
        );
      };

      const pingInterval = setInterval(() => {
        controller.enqueue(encoder.encode(': ping\n\n'));
      }, 15000);

      try {
        // Fetch mission
        const { data: mission } = await supabaseAdmin
          .from('missions')
          .select('*')
          .eq('id', missionId)
          .single();

        if (!mission) {
          send('error', { message: 'Mission not found' });
          controller.close();
          return;
        }

        // Fetch existing outputs
        const { data: existingOutputs } = await supabaseAdmin
          .from('agent_outputs')
          .select('*')
          .eq('mission_id', missionId);

        const getExistingOutput = (type: string) => 
          existingOutputs?.find(o => o.agent_type === type)?.content;

        const getExistingRawText = (type: string) => 
          existingOutputs?.find(o => o.agent_type === type)?.raw_text;

        // Update status to running if not already complete/failed
        if (mission.status !== 'complete') {
          await supabaseAdmin
            .from('missions')
            .update({ status: 'running' })
            .eq('id', missionId);
        }

        // --- RESEARCH AGENT ---
        let research = getExistingOutput('research') as any;
        if (research) {
          send('agent_start', { agent: 'research' });
          await delay(100);
          send('agent_complete', { agent: 'research', data: research });
        } else {
          send('agent_start', { agent: 'research' });
          await delay(600);
          research = await runResearchAgent(mission.goal);
          await supabaseAdmin.from('agent_outputs').insert({
            mission_id: missionId,
            agent_type: 'research',
            content: research
          });
          send('agent_complete', { agent: 'research', data: research });
        }

        // --- STRATEGY AGENT ---
        let strategy = getExistingOutput('strategy') as any;
        if (strategy) {
          send('agent_start', { agent: 'strategy' });
          await delay(100);
          send('agent_complete', { agent: 'strategy', data: strategy });
        } else {
          await delay(400);
          send('agent_start', { agent: 'strategy' });
          strategy = await runStrategyAgent(mission.goal, research);
          await supabaseAdmin.from('agent_outputs').insert({
            mission_id: missionId,
            agent_type: 'strategy',
            content: strategy
          });
          await supabaseAdmin
            .from('missions')
            .update({ startup_name: strategy.startup_name })
            .eq('id', missionId);
          send('agent_complete', { agent: 'strategy', data: strategy });
        }

        // --- MARKETING AGENT ---
        let marketing = getExistingOutput('marketing') as any;
        if (marketing) {
          send('agent_start', { agent: 'marketing' });
          await delay(100);
          send('agent_complete', { agent: 'marketing', data: marketing });
        } else {
          await delay(400);
          send('agent_start', { agent: 'marketing' });
          marketing = await runMarketingAgent(mission.goal, research, strategy);
          await supabaseAdmin.from('agent_outputs').insert({
            mission_id: missionId,
            agent_type: 'marketing',
            content: marketing
          });
          send('agent_complete', { agent: 'marketing', data: marketing });
        }

        // --- DOCS AGENT ---
        let docs = getExistingOutput('docs') as any;
        if (docs) {
          send('agent_start', { agent: 'docs' });
          await delay(100);
          send('agent_complete', { agent: 'docs', data: docs });
        } else {
          await delay(400);
          send('agent_start', { agent: 'docs' });
          docs = await runDocsAgent(mission.goal, research, strategy);
          await supabaseAdmin.from('agent_outputs').insert({
            mission_id: missionId,
            agent_type: 'docs',
            content: docs
          });
          send('agent_complete', { agent: 'docs', data: docs });
        }

        // --- CODEX BUILDER AGENT ---
        let codex = getExistingOutput('codex') ? { description: (getExistingOutput('codex') as any).description, html: getExistingRawText('codex') } : null;
        if (codex && codex.html && !codex.html.includes('Page is being generated...')) {
          send('agent_start', { agent: 'codex' });
          await delay(100);
          send('agent_complete', { agent: 'codex', data: { description: codex.description } });
        } else {
          await delay(400);
          send('agent_start', { agent: 'codex' });
          const codexRes = await runCodexAgent(mission.goal, research, strategy, marketing);
          codex = { description: codexRes.description, html: codexRes.html };
          
          // Delete old codex output if it exists to avoid unique constraint issues or duplication
          await supabaseAdmin.from('agent_outputs').delete().eq('mission_id', missionId).eq('agent_type', 'codex');

          await supabaseAdmin.from('agent_outputs').insert({
            mission_id: missionId,
            agent_type: 'codex',
            content: { description: codexRes.description },
            raw_text: codexRes.html
          });
          send('agent_complete', { agent: 'codex', data: { description: codexRes.description } });
        }

        // --- TASK GENERATION ---
        const { data: existingTasks } = await supabaseAdmin
          .from('tasks')
          .select('*')
          .eq('mission_id', missionId);

        let tasks = existingTasks || [];
        if (tasks.length > 0) {
          send('tasks_generated', { tasks });
        } else {
          await delay(200);
          tasks = await generateTasks(missionId, research, strategy);
          send('tasks_generated', { tasks });
        }

        // --- SAVE MEMORY ---
        const { data: existingMemory } = await supabaseAdmin
          .from('startup_memory')
          .select('*')
          .eq('mission_id', missionId)
          .maybeSingle();

        if (!existingMemory) {
          await supabaseAdmin.from('startup_memory').insert({
            mission_id: missionId,
            startup_name: strategy.startup_name,
            target_audience: research.target_audience.primary,
            value_proposition: strategy.value_proposition,
            market_size: research.market_size,
            pricing_model: strategy.pricing_model.type,
            context: { research, strategy, marketing }
          });
        }

        // Complete mission
        await supabaseAdmin
          .from('missions')
          .update({ status: 'complete' })
          .eq('id', missionId);

        send('mission_complete', { missionId });

      } catch (err: unknown) {
        console.error('Mission execution error:', err);
        await supabaseAdmin
          .from('missions')
          .update({ status: 'failed' })
          .eq('id', missionId);
        const message = err instanceof Error ? err.message : 'Execution failed';
        send('error', { message });
      } finally {
        clearInterval(pingInterval);
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    }
  });
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
