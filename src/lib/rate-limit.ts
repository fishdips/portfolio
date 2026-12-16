/**
 * A small sliding-window rate limiter kept in memory.
 *
 * Honest limits: on Vercel each server instance has its own memory, so this
 * slows down one sender hammering the form, but it is not a global guarantee.
 * The daily cap below protects the email quota either way.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return function check(key: string, now = Date.now()): { ok: boolean; retryAfterMs: number } {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return { ok: false, retryAfterMs: windowMs - (now - recent[0]) };
    }
    recent.push(now);
    hits.set(key, recent);

    // Don't let the map grow forever: drop senders with no recent hits.
    if (hits.size > 5_000) {
      for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    return { ok: true, retryAfterMs: 0 };
  };
}
