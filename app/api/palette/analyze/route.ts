/**
 * POST /api/palette/analyze
 * Analyzes brand colors and returns personality metadata.
 * Non-streaming — response is small and fast.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { generateMessage } from '@/lib/claude';
import { buildAnalyzePrompt } from '@/lib/prompts';
import type { AnalyzeRequest, BrandPersonality } from '@/types/gradient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: AnalyzeRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { palette } = body;

  if (!palette?.primary || !palette?.secondary) {
    return NextResponse.json(
      { error: 'palette.primary and palette.secondary are required' },
      { status: 400 }
    );
  }

  try {
    const prompt = buildAnalyzePrompt(palette);
    const raw = await generateMessage(prompt, 512);

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: 'Failed to parse personality from AI response' },
        { status: 500 }
      );
    }

    const personality = JSON.parse(jsonMatch[0]) as BrandPersonality;
    return NextResponse.json({ personality });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
