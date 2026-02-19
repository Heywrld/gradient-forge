/**
 * lib/ratelimit.ts
 * Rate limiting using Vercel KV (Redis).
 * Applied to /api/generate to prevent Claude API abuse.
 * Fails open (allows request) when KV is not configured — safe for local dev.
 */

interface RateLimitResult {
  success: boolean;
  remaining: number;
  limit: number;
  reset: number;
}

const OPEN: RateLimitResult = {
  success: true,
  remaining: 999,
  limit: 999,
  reset: 0,
};

function isKvConfigured(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function rateLimit(
  identifier: string,
  limit = 10,
  windowSecs = 60
): Promise<RateLimitResult> {
  if (!isKvConfigured()) return OPEN;

  // Dynamic import so the module doesn't crash at load time when KV is missing
  const { kv } = await import('@/lib/kv');
  const key = `ratelimit:${identifier}`;

  const count = await kv.incr(key);
  if (count === 1) await kv.expire(key, windowSecs);

  const ttl = await kv.ttl(key);
  const reset = Math.floor(Date.now() / 1000) + (ttl > 0 ? ttl : windowSecs);

  return {
    success: count <= limit,
    remaining: Math.max(0, limit - count),
    limit,
    reset,
  };
}

export function getRateLimitIdentifier(req: Request): string {
  const clerkUserId = req.headers.get('x-clerk-user-id');
  if (clerkUserId) return `user:${clerkUserId}`;

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    'anonymous';

  return `ip:${ip}`;
}
