/**
 * POST /api/preview/create
 * Stores a gradient preview in Vercel KV and returns the preview URL.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { kv, KV_PREVIEW_TTL } from '@/lib/kv';
import type { PreviewPayload } from '@/types/gradient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Simple nanoid-style ID without the dependency
function generateId(): string {
  return Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
}

export async function POST(req: NextRequest) {
  let body: Omit<PreviewPayload, 'createdAt'>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body?.gradient || !body?.palette) {
    return NextResponse.json({ error: 'gradient and palette are required' }, { status: 400 });
  }

  const id = generateId();
  const payload: PreviewPayload = {
    ...body,
    createdAt: new Date().toISOString(),
  };

  await kv.set(`preview:${id}`, payload, { ex: KV_PREVIEW_TTL });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.headers.get('origin') ?? '';
  const previewUrl = `${baseUrl}/preview/${id}`;

  return NextResponse.json({ id, previewUrl });
}
