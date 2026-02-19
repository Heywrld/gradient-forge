/**
 * GET  /api/palettes  — List user's saved palettes (protected)
 * POST /api/palettes  — Save a new palette (protected)
 */

import { type NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDb, palettes } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import type { BrandPalette, BrandPersonality } from '@/types/gradient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const results = await db
    .select()
    .from(palettes)
    .where(eq(palettes.userId, userId))
    .orderBy(desc(palettes.createdAt));

  return NextResponse.json({ palettes: results });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { name: string; colors: BrandPalette; personality?: BrandPersonality };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body?.name || !body?.colors?.primary || !body?.colors?.secondary) {
    return NextResponse.json(
      { error: 'name, colors.primary, and colors.secondary are required' },
      { status: 400 }
    );
  }

  const db = getDb();
  const [inserted] = await db
    .insert(palettes)
    .values({
      userId,
      name: body.name,
      colors: body.colors,
      personality: body.personality ?? null,
    })
    .returning();

  return NextResponse.json({ palette: inserted }, { status: 201 });
}
