export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { data: mission, error: mErr } = await supabaseAdmin
    .from('missions')
    .select('*')
    .eq('id', params.id)
    .single();

  if (mErr) return NextResponse.json({ error: 'Mission not found' }, { status: 404 });

  const { data: outputs } = await supabaseAdmin
    .from('agent_outputs')
    .select('*')
    .eq('mission_id', params.id)
    .order('created_at', { ascending: true });

  const { data: tasks } = await supabaseAdmin
    .from('tasks')
    .select('*')
    .eq('mission_id', params.id)
    .order('created_at', { ascending: true });

  const { data: memory } = await supabaseAdmin
    .from('startup_memory')
    .select('*')
    .eq('mission_id', params.id)
    .single();

  return NextResponse.json({ mission, outputs: outputs || [], tasks: tasks || [], memory });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { html } = await req.json();
    if (!html) {
      return NextResponse.json({ error: 'HTML content required' }, { status: 400 });
    }

    const { data: outputs, error: fetchErr } = await supabaseAdmin
      .from('agent_outputs')
      .select('id')
      .eq('mission_id', params.id)
      .eq('agent_type', 'codex');

    if (fetchErr || !outputs || outputs.length === 0) {
      // If output record doesn't exist, insert one
      const { error: insErr } = await supabaseAdmin
        .from('agent_outputs')
        .insert({
          mission_id: params.id,
          agent_type: 'codex',
          raw_text: html
        });

      if (insErr) {
        return NextResponse.json({ error: insErr.message }, { status: 500 });
      }
    } else {
      // Otherwise, update the existing record
      const { error: updErr } = await supabaseAdmin
        .from('agent_outputs')
        .update({ raw_text: html })
        .eq('mission_id', params.id)
        .eq('agent_type', 'codex');

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
