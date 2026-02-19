/**
 * POST /api/palette/extract
 * Extracts brand colors and personality from an uploaded PDF brand guide.
 * Accepts multipart/form-data with a 'file' field (PDF, max 20MB).
 */

import { type NextRequest, NextResponse } from 'next/server';
import { generateMessage } from '@/lib/claude';
import { buildExtractPrompt } from '@/lib/prompts';
import type { ExtractedBrand } from '@/types/gradient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // pdf-parse is a CommonJS module with complex resolution
  // Use require() directly in Node.js runtime - Next.js handles this correctly
  // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
  const pdfParse = require('pdf-parse');
  const data = await pdfParse(buffer);
  return data.text ?? '';
}

function findHexCodes(text: string): string[] {
  const pattern = /#([0-9a-fA-F]{6})\b/g;
  const matches = text.match(pattern) ?? [];
  // Deduplicate, preserve order
  return Array.from(new Set(matches));
}

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
  }

  const file = formData.get('file');

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: `File too large — max 20MB (yours is ${(file.size / 1024 / 1024).toFixed(1)}MB)` },
      { status: 413 }
    );
  }

  // Accept PDF and also plain text (for .md brand guides like the user's)
  const fileName = (file as File).name ?? '';
  const isPdf = file.type === 'application/pdf' || fileName.endsWith('.pdf');
  const isText = file.type.startsWith('text/') || fileName.endsWith('.md') || fileName.endsWith('.txt');

  if (!isPdf && !isText) {
    return NextResponse.json(
      { error: 'Upload a PDF or text brand guide file' },
      { status: 400 }
    );
  }

  try {
    let text: string;

    if (isPdf) {
      const buffer = Buffer.from(await file.arrayBuffer());
      text = await extractTextFromPdf(buffer);
    } else {
      text = await file.text();
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Couldn't extract text from this file. It may be a scanned image PDF." },
        { status: 422 }
      );
    }

    const foundHexes = findHexCodes(text);
    const prompt = buildExtractPrompt(text, foundHexes);
    const raw = await generateMessage(prompt, 512);

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: 'Failed to parse brand data from AI response' },
        { status: 500 }
      );
    }

    const extracted = JSON.parse(jsonMatch[0]) as ExtractedBrand;

    // Validate that we got at least primary + secondary
    if (!extracted?.colors?.primary || !extracted?.colors?.secondary) {
      return NextResponse.json(
        { error: "Couldn't find enough color information in this document. Try adding colors manually." },
        { status: 422 }
      );
    }

    return NextResponse.json({ extracted });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Extraction failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
