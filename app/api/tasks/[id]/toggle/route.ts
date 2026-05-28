import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { completed, stage } = await req.json();

  const updateFields: Record<string, any> = {};
  if (completed !== undefined) updateFields.completed = completed;
  if (stage !== undefined) updateFields.stage = stage;

  const { data, error } = await supabaseAdmin
    .from('tasks')
    .update(updateFields)
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ task: data });
}

