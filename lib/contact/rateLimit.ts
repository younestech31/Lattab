/**
 * Bounded in-memory sliding-window rate limiter.
 *
 * Notes / limitations (by design, documented here):
 * - State is per-process. On serverless platforms each instance keeps its
 *   own counters, so this is a best-effort abuse brake, not a hard quota.
 *   For a hard quota, swap this class for a shared store (e.g. Upstash
 *   Redis) behind the same peek/record interface.
 * - The map is capped (`maxEntries`): once full, expired entries are swept
 *   and then the oldest-inserted entry is evicted, so a flood of distinct
 *   IPs cannot grow memory without bound.
 */
export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  maxEntries?: number;
}

export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly options: RateLimiterOptions) {}

  /** Number of tracked keys (exposed for tests/observability). */
  get size(): number {
    return this.hits.size;
  }

  private prune(key: string, now: number): number[] {
    const timestamps = this.hits.get(key);
    if (!timestamps) return [];
    const fresh = timestamps.filter((t) => now - t < this.options.windowMs);
    if (fresh.length === 0) this.hits.delete(key);
    else if (fresh.length !== timestamps.length) this.hits.set(key, fresh);
    return fresh;
  }

  /** Check without consuming quota (e.g. before validation runs). */
  peek(key: string, now: number = Date.now()): RateLimitResult {
    const timestamps = this.prune(key, now);
    if (timestamps.length >= this.options.max) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((this.options.windowMs - (now - timestamps[0])) / 1000),
      );
      return { allowed: false, retryAfterSeconds };
    }
    return { allowed: true };
  }

  /** Consume one unit of quota for `key`. Call only for accepted work. */
  record(key: string, now: number = Date.now()): void {
    const maxEntries = this.options.maxEntries ?? 10_000;
    if (!this.hits.has(key) && this.hits.size >= maxEntries) {
      // Sweep expired keys first; if still full, evict the oldest inserted.
      for (const tracked of [...this.hits.keys()]) this.prune(tracked, now);
      if (this.hits.size >= maxEntries) {
        const oldest = this.hits.keys().next().value;
        if (oldest !== undefined) this.hits.delete(oldest);
      }
    }
    const timestamps = this.prune(key, now);
    timestamps.push(now);
    this.hits.set(key, timestamps);
  }
}
