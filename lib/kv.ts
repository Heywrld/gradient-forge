/**
 * lib/kv.ts
 * Vercel KV (Redis-compatible) client for ephemeral preview URLs and rate limiting.
 */

import { kv } from '@vercel/kv';
export { kv };

export const KV_PREVIEW_TTL = 60 * 60 * 24; // 24 hours in seconds
