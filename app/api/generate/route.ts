/**
 * POST /api/generate
 * Streams Claude's gradient generation via SSE.
 * Rate limited per user/IP.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { streamMessage } from '@/lib/claude';
import { buildGeneratePrompt } from '@/lib/prompts';
import { buildGradientCss, buildTailwindGradient, gradientAccessibility } from '@/lib/colorTheory';
import { rateLimit, getRateLimitIdentifier } from '@/lib/ratelimit';
import type { GenerateRequest, Gradient, ColorStop } from '@/types/gradient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // --- Rate limiting ---
  const identifier = getRateLimitIdentifier(req);
  const limit = await rateLimit(identifier, 10, 60);

  if (!limit.success) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again in a moment.' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(limit.limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(limit.reset),
        },
      }
    );
  }

  // --- Parse request ---
  let body: GenerateRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { palette, context, personality, mode } = body;

  if (!palette?.primary || !palette?.secondary || !context || !personality || !mode) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // --- SSE Stream ---
  const encoder = new TextEncoder();
  const prompt = buildGeneratePrompt(palette, context, personality, mode);

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const anthropicStream = await streamMessage(prompt, 1024);
        let buffer = '';

        for await (const chunk of anthropicStream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            buffer += chunk.delta.text;
          }
        }

        // Parse the complete JSON response from Claude
        const jsonMatch = buffer.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          send({ type: 'error', message: 'Failed to parse gradient from AI response' });
          controller.close();
          return;
        }

        const parsed = JSON.parse(jsonMatch[0]) as {
          name: string;
          stops: ColorStop[];
          angle: number;
          reasoning: string;
        };

        const css = buildGradientCss(parsed.stops, parsed.angle);
        const tailwind = buildTailwindGradient(parsed.stops, parsed.angle);

        // Pick the middle stop color as representative for WCAG checks
        const midStop = parsed.stops[Math.floor(parsed.stops.length / 2)];
        const accessibility = gradientAccessibility(midStop.color);

        const gradient: Gradient = {
          name: parsed.name,
          context,
          personality,
          mode,
          stops: parsed.stops,
          angle: parsed.angle,
          css,
          tailwind,
          ...accessibility,
          aiGenerated: true,
          userEdited: false,
        };

        send({ type: 'gradient', gradient });
        send({ type: 'done' });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        send({ type: 'error', message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-RateLimit-Limit': String(limit.limit),
      'X-RateLimit-Remaining': String(limit.remaining),
      'X-RateLimit-Reset': String(limit.reset),
    },
  });
}
