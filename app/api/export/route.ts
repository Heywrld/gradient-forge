/**
 * POST /api/export
 * Server-side PDF generation via @react-pdf/renderer.
 */

import { type NextRequest, NextResponse } from 'next/server';
import type { Gradient, BrandPalette } from '@/types/gradient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: { gradient: Gradient; palette: BrandPalette; brandName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body?.gradient || !body?.palette) {
    return NextResponse.json({ error: 'gradient and palette are required' }, { status: 400 });
  }

  try {
    const { renderToBuffer } = await import('@react-pdf/renderer');
    const { GradientPdfDocument } = await import('@/components/Export/GradientPdfDocument');
    const { createElement } = await import('react');

    const element = createElement(GradientPdfDocument, {
      gradient: body.gradient,
      palette: body.palette,
      brandName: body.brandName ?? 'Brand',
    }) as any; // @react-pdf/renderer expects its own ReactElement subtype

    const buffer: Buffer = await renderToBuffer(element);

    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="gradient-${body.gradient.name.toLowerCase().replace(/\s+/g, '-')}.pdf"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PDF generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
