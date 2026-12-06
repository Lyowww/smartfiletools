/**
 * Burst rate limiting (complements daily quotas). The in-memory implementation is per-instance;
 * swap in a shared store (e.g. Upstash Redis) for multi-instance production deployments.
 */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  hit(key: string): Promise<RateLimitResult>;
}

export class MemoryRateLimiter implements RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  async hit(key: string): Promise<RateLimitResult> {
    const t = this.now();
    const since = t - this.windowMs;
    const list = (this.hits.get(key) ?? []).filter((x) => x > since);
    if (list.length >= this.limit) {
      this.hits.set(key, list);
      const retry = Math.ceil((list[0]! + this.windowMs - t) / 1000);
      return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(1, retry) };
    }
    list.push(t);
    this.hits.set(key, list);
    if (this.hits.size > 10_000) this.prune(since);
    return { allowed: true, remaining: this.limit - list.length, retryAfterSeconds: 0 };
  }

  private prune(since: number) {
    for (const [k, v] of this.hits) if (v.every((x) => x <= since)) this.hits.delete(k);
  }
}
