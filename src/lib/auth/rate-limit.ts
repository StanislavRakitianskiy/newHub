type Entry = { failures: number; resetAt: number };

type Options = {
  maxFailures: number;
  windowMs: number;
  // Upper bound on tracked IPs, so forged addresses cannot grow memory without limit.
  maxEntries?: number;
  now?: () => number;
};

// In-memory limiter of failed login attempts per IP (fixed window from the first failure).
// State lives in this process only and resets on restart, which is enough for one web instance.
export class FailedAttemptLimiter {
  private readonly entries = new Map<string, Entry>();
  private readonly maxFailures: number;
  private readonly windowMs: number;
  private readonly maxEntries: number;
  private readonly now: () => number;

  constructor(options: Options) {
    this.maxFailures = options.maxFailures;
    this.windowMs = options.windowMs;
    this.maxEntries = options.maxEntries ?? 10_000;
    this.now = options.now ?? Date.now;
  }

  // Milliseconds until the IP may try again, or 0 when it is not blocked.
  retryAfterMs(ip: string): number {
    const entry = this.activeEntry(ip);
    if (!entry || entry.failures < this.maxFailures) {
      return 0;
    }
    return entry.resetAt - this.now();
  }

  recordFailure(ip: string): void {
    const entry = this.activeEntry(ip);
    if (entry) {
      entry.failures += 1;
      return;
    }
    this.evictIfFull();
    this.entries.set(ip, { failures: 1, resetAt: this.now() + this.windowMs });
  }

  reset(ip: string): void {
    this.entries.delete(ip);
  }

  private activeEntry(ip: string): Entry | undefined {
    const entry = this.entries.get(ip);
    if (entry && entry.resetAt <= this.now()) {
      this.entries.delete(ip);
      return undefined;
    }
    return entry;
  }

  private evictIfFull(): void {
    if (this.entries.size < this.maxEntries) {
      return;
    }
    const now = this.now();
    for (const [ip, entry] of this.entries) {
      if (entry.resetAt <= now) {
        this.entries.delete(ip);
      }
    }
    // Still full: drop the oldest entry (Map keeps insertion order).
    if (this.entries.size >= this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) {
        this.entries.delete(oldest);
      }
    }
  }
}

export const loginLimiter = new FailedAttemptLimiter({
  maxFailures: 5,
  windowMs: 15 * 60 * 1000,
});
