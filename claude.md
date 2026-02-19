# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Overview

GradientForge is an AI-powered gradient generator for brand guidelines with light/dark mode support, mobile preview via QR codes, and professional PDF exports.

**Tech Stack:**
- Framework: Next.js 14 (App Router) — full-stack, single deployment
- Language: TypeScript throughout (frontend + backend API routes)
- Styling: TailwindCSS
- Database: PostgreSQL via Neon — Drizzle ORM for type-safe queries and migrations
- Cache/KV: Vercel KV (Redis-compatible) for ephemeral preview URLs and rate limiting
- Auth: Clerk.dev (hybrid — works without login, optional signup)
- AI: Claude API (claude-sonnet-4-6) with SSE streaming
- State Management: TanStack Query (React Query)
- PDF: `@react-pdf/renderer` (server-side, via API route)

**Why Next.js over separate React + Go:**
- Single deployment to Vercel instead of managing frontend + backend separately
- Shared TypeScript types across API routes and components — no duplication
- Claude API key stays server-side in API routes — never exposed to browser
- Clerk has first-class Next.js support — no manual JWT middleware needed
- CORS is eliminated entirely
- Vercel KV replaces Upstash Redis with one-line setup

---

## Project Structure

```
gradientforge/
├── app/
│   ├── api/
│   │   ├── generate/
│   │   │   └── route.ts          # Claude API — SSE streaming gradient generation
│   │   ├── palette/
│   │   │   └── analyze/
│   │   │       └── route.ts      # Claude API — brand personality analysis
│   │   ├── preview/
│   │   │   ├── create/
│   │   │   │   └── route.ts      # Store preview in Vercel KV, return URL
│   │   │   └── [id]/
│   │   │       └── route.ts      # Serve preview HTML for QR code scanning
│   │   ├── export/
│   │   │   └── route.ts          # Server-side PDF generation
│   │   └── palettes/
│   │       ├── route.ts          # GET (list) + POST (save) — protected
│   │       └── [id]/
│   │           └── route.ts      # DELETE — protected
│   ├── layout.tsx                # ClerkProvider, QueryClientProvider
│   ├── page.tsx                  # Main app entry
│   └── preview/
│       └── [id]/
│           └── page.tsx          # Public mobile-optimized preview page
├── components/
│   ├── auth/                     # Clerk auth components
│   ├── ColorInput/               # Brand palette input
│   ├── GradientGenerator/        # AI generation UI with streaming
│   ├── Preview/                  # Desktop/mobile/QR preview
│   └── Export/                   # PDF/CSS/Tailwind export
├── lib/
│   ├── claude.ts                 # Claude client (streaming + non-streaming)
│   ├── db/
│   │   ├── schema.ts             # Drizzle schema definitions
│   │   ├── index.ts              # DB client
│   │   └── migrations/           # Drizzle-generated migrations
│   ├── kv.ts                     # Vercel KV client
│   ├── ratelimit.ts              # Rate limiting using Vercel KV
│   ├── colorTheory.ts            # Single source of truth for color math + WCAG
│   ├── storage.ts                # localStorage wrapper (non-auth users)
│   └── queryKeys.ts              # TanStack Query key factory
├── hooks/                        # React Query hooks
├── types/
│   └── gradient.ts               # Shared TypeScript types (used by both components and API routes)
├── drizzle.config.ts
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Core Features (v1 MVP)

### Must-Have Features
1. **Gradient Generation**: Claude analyzes brand colors and streams contextual gradients back in real-time
2. **Mobile Preview**: Device frames (iPhone, Pixel, iPad) + QR code for real device testing
3. **PDF Export**: Server-side professional style guide with code snippets and accessibility specs
4. **Hybrid Auth**: Works without login (localStorage), optional Clerk signup to save palettes

### Authentication Flow
- **Without Login**: All gradients stored in localStorage (ephemeral)
- **With Login**: Palettes saved to PostgreSQL, unlimited history
- **Upgrade Path**: Gentle prompt after first export ("Sign up to save these forever")
- **Migration**: When user signs up, localStorage data must be migrated to their account — this is the highest-value retention moment. Do not skip this.

### Streaming (Day 1 Requirement)
Claude generation must stream via SSE. Do not build a blocking request/response for this feature — users staring at a 4-second spinner will churn. The API route streams, the frontend consumes with `EventSource` or `fetch` with `ReadableStream`.

### Gradient Contexts
- Hero backgrounds, Card surfaces, Buttons/CTAs, Accent elements, Loading states

### Gradient Personalities
- Subtle, Energetic, Elegant, Techy

---

## Environment Variables

Create `.env.local`:
```bash
# Claude API
ANTHROPIC_API_KEY=sk-ant-api03-...

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Database (Neon)
DATABASE_URL=postgresql://user:pass@host:5432/gradientforge

# Vercel KV (set automatically on Vercel, add locally from dashboard)
KV_URL=redis://...
KV_REST_API_URL=https://...
KV_REST_API_TOKEN=...
KV_REST_API_READ_ONLY_TOKEN=...
```

---

## Key Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@clerk/nextjs": "^5.0.0",
    "@tanstack/react-query": "^5.17.0",
    "@vercel/kv": "^1.0.0",
    "drizzle-orm": "^0.29.0",
    "@neondatabase/serverless": "^0.7.0",
    "@react-pdf/renderer": "^3.3.0",
    "chroma-js": "^2.4.2",
    "qrcode.react": "^3.1.0",
    "framer-motion": "^10.16.0",
    "ai": "^3.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "drizzle-kit": "^0.20.0",
    "tailwindcss": "^3.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio"
  }
}
```

---

## Database Schema (Drizzle)

```typescript
// lib/db/schema.ts
import { pgTable, uuid, text, jsonb, integer, boolean, decimal, timestamp } from 'drizzle-orm/pg-core';

export const palettes = pgTable('palettes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(), // Clerk user ID
  name: text('name').notNull(),
  colors: jsonb('colors').notNull(), // { primary, secondary, accent, neutral }
  personality: jsonb('personality'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const gradients = pgTable('gradients', {
  id: uuid('id').primaryKey().defaultRandom(),
  paletteId: uuid('palette_id').references(() => palettes.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  context: text('context').notNull(), // hero | card | button | accent | loading
  personality: text('personality').notNull(), // subtle | energetic | elegant | techy
  mode: text('mode').notNull(), // light | dark
  stops: jsonb('stops').notNull(), // [{ color, position }]
  angle: integer('angle').notNull(),
  css: text('css').notNull(),
  tailwind: text('tailwind').notNull(),
  contrastWhite: decimal('contrast_white', { precision: 5, scale: 2 }),
  contrastBlack: decimal('contrast_black', { precision: 5, scale: 2 }),
  wcagLevel: text('wcag_level'), // AAA | AA | A | Fail
  recommendedTextColor: text('recommended_text_color'),
  aiGenerated: boolean('ai_generated').default(true),
  userEdited: boolean('user_edited').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});
```

Run migrations with `npm run db:migrate`. Never run raw SQL manually.

---

## API Routes

### Public (No Auth)
```
POST /api/palette/analyze       Brand color → personality analysis
POST /api/generate              Brand colors → streaming SSE gradient generation
POST /api/preview/create        Store preview in KV, return URL + QR
GET  /api/preview/[id]          Serve mobile preview HTML
POST /api/export                Server-side PDF generation
```

### Protected (Clerk session required)
```
GET    /api/palettes            List user's saved palettes
POST   /api/palettes            Save palette to PostgreSQL
DELETE /api/palettes/[id]       Delete palette
```

Use `auth()` from `@clerk/nextjs/server` in API routes. No manual JWT parsing.

---

## Rate Limiting

Every `/api/generate` request calls Claude API and costs money. Rate limiting is **required before any public URL is shared**. Use Vercel KV:

```typescript
// lib/ratelimit.ts
import { kv } from '@vercel/kv';

export async function rateLimit(identifier: string, limit = 10, window = 60) {
  const key = `ratelimit:${identifier}`;
  const count = await kv.incr(key);
  if (count === 1) await kv.expire(key, window);
  return { success: count <= limit, remaining: Math.max(0, limit - count) };
}
```

Apply to `/api/generate` using IP or Clerk user ID as identifier.

---

## Streaming Implementation Pattern

```typescript
// app/api/generate/route.ts
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
  const { palette, context, personality, mode } = await req.json();

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const anthropicStream = await client.messages.stream({
        model: 'claude-sonnet-4-6',
        max_tokens: 2048,
        messages: [{ role: 'user', content: buildPrompt(palette, context, personality, mode) }],
      });

      for await (const chunk of anthropicStream) {
        if (chunk.type === 'content_block_delta') {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk.delta)}\n\n`));
        }
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  });
}
```

---

## Color Theory

`lib/colorTheory.ts` is the **single source of truth** for all color math and WCAG contrast calculations. Do not duplicate color logic in components. Components call this library; they do not implement their own color math.

WCAG contrast ratio formula: `(L1 + 0.05) / (L2 + 0.05)` where L is relative luminance.
- AAA: ≥ 7:1 (normal text), ≥ 4.5:1 (large text)
- AA: ≥ 4.5:1 (normal text), ≥ 3:1 (large text)

---

## State Management

- **Server state** (API data): TanStack Query
- **UI state** (hover, open/closed): `useState`
- **Auth state**: Clerk's `useAuth()` / `useUser()`
- **Non-auth user data**: `lib/storage.ts` (localStorage wrapper)

Query key factory lives in `lib/queryKeys.ts`. All queries reference it — no inline string keys.

---

## Deployment

Single deployment to Vercel. No separate backend service.

```bash
vercel --prod
```

**Required environment variables in Vercel dashboard:**
- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `DATABASE_URL`
- Vercel KV variables are injected automatically when KV store is linked

---

## Common Commands

```bash
# Development
npm run dev              # Start dev server (localhost:3000)
npm run type-check       # TypeScript check
npm run lint             # ESLint

# Database
npm run db:generate      # Generate migration from schema changes
npm run db:migrate       # Apply migrations to database
npm run db:studio        # Open Drizzle Studio (visual DB browser)

# Production
npm run build            # Build for production
npm run start            # Start production server
```

---

## When to Add a Go Service

Not now. Extract a Go service only when you have a **specific, measured problem**: gradient generation queuing at scale, batch processing, or real-time collaboration. For MVP, Next.js API routes handle all backend logic.

---

## Git Hooks

### Pre-Commit (`.git/hooks/pre-commit`)
```bash
#!/bin/sh

# Check for secrets
if git diff --cached | grep -iE "(sk-ant-|ANTHROPIC_API_KEY|CLERK_SECRET|pk_test_|sk_test_)"; then
  echo "Possible API key in staged files. Aborting."
  exit 1
fi

# Prevent .env commits
if git diff --cached --name-only | grep -qE "\.env$|\.env\.local$"; then
  echo "Attempting to commit .env file. Aborting."
  exit 1
fi

npm run type-check && npm run lint
```

```bash
chmod +x .git/hooks/pre-commit
```

### Commit Message (`.git/hooks/commit-msg`)
Enforce conventional commits: `feat|fix|docs|style|refactor|test|chore(scope): message`

```bash
chmod +x .git/hooks/commit-msg
```

---

## MVP Build Order

Build in this sequence — validate before adding complexity:

1. **Core loop**: Color input → Claude API (non-streaming first) → display gradient CSS
2. **Add streaming**: Replace blocking call with SSE — this changes the feel entirely
3. **Add rate limiting**: Before sharing any public link
4. **Preview + QR**: Vercel KV for ephemeral preview storage
5. **PDF export**: Server-side via API route with `@react-pdf/renderer`
6. **Auth**: Clerk integration + localStorage migration on signup
7. **Persistence**: Save palettes to PostgreSQL

Do not build PDF, auth, or QR before the core generation loop feels right.
