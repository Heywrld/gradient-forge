/**
 * DELETE /api/palettes/[id] — Delete a palette (protected, owner only)
 */

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDb, palettes } from '@/lib/db';
import { and, eq } from 'drizzle-orm';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const deleted = await db
    .delete(palettes)
    .where(and(eq(palettes.id, params.id), eq(palettes.userId, userId)))
    .returning({ id: palettes.id });

  if (deleted.length === 0) {
    return NextResponse.json({ error: 'Not found or not authorized' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
