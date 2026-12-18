import { describe, expect, it } from "vitest";
import { getClientIp } from "./client-ip";
import { FailedAttemptLimiter } from "./rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

function limiterWithClock() {
  let now = 1_000_000;
  const limiter = new FailedAttemptLimiter({ maxFailures: 5, windowMs: WINDOW_MS, now: () => now });
  return { limiter, advance: (ms: number) => (now += ms) };
}

describe("FailedAttemptLimiter", () => {
  it("blocks an IP after 5 failures and unblocks it after the window", () => {
    const { limiter, advance } = limiterWithClock();
    for (let i = 0; i < 4; i++) limiter.recordFailure("1.1.1.1");
    expect(limiter.retryAfterMs("1.1.1.1")).toBe(0);

    limiter.recordFailure("1.1.1.1");
    expect(limiter.retryAfterMs("1.1.1.1")).toBe(WINDOW_MS);
    expect(limiter.retryAfterMs("2.2.2.2")).toBe(0);

    advance(WINDOW_MS);
    expect(limiter.retryAfterMs("1.1.1.1")).toBe(0);
  });

  it("forgets failures after a successful login", () => {
    const { limiter } = limiterWithClock();
    for (let i = 0; i < 5; i++) limiter.recordFailure("1.1.1.1");
    limiter.reset("1.1.1.1");
    expect(limiter.retryAfterMs("1.1.1.1")).toBe(0);
  });

  it("keeps memory bounded", () => {
    const limiter = new FailedAttemptLimiter({ maxFailures: 5, windowMs: WINDOW_MS, maxEntries: 2 });
    for (let i = 0; i < 5; i++) limiter.recordFailure("a");
    limiter.recordFailure("b");
    limiter.recordFailure("c");
    // "a" was the oldest entry and got evicted.
    expect(limiter.retryAfterMs("a")).toBe(0);
  });
});

describe("getClientIp", () => {
  it("takes the rightmost X-Forwarded-For entry, added by the proxy", () => {
    const headers = new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" });
    expect(getClientIp(headers)).toBe("203.0.113.7");
  });

  it("falls back when the header is absent", () => {
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});
