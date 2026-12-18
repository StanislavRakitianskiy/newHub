import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isPasswordCorrect } from "@/lib/auth/password";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";
import { POST } from "./route";

const PASSWORD = "correct horse battery staple";
const SECRET = "test-secret-0123456789abcdefghijklmnop";

let ipCounter = 0;
function freshIp(): string {
  ipCounter += 1;
  return `198.51.100.${ipCounter}`;
}

function loginRequest(password: string, ip: string): Request {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
    body: JSON.stringify({ password }),
  });
}

// Runs the handler while fast-forwarding the failure delay.
async function post(request: Request): Promise<Response> {
  const pending = POST(request);
  await vi.advanceTimersByTimeAsync(1000);
  return pending;
}

describe("isPasswordCorrect", () => {
  it("accepts only the exact password", () => {
    expect(isPasswordCorrect(PASSWORD, PASSWORD)).toBe(true);
    expect(isPasswordCorrect("wrong", PASSWORD)).toBe(false);
    expect(isPasswordCorrect(`${PASSWORD} `, PASSWORD)).toBe(false);
    expect(isPasswordCorrect("", PASSWORD)).toBe(false);
  });

  it("throws when AUTH_PASSWORD is not set", () => {
    expect(() => isPasswordCorrect(PASSWORD, "")).toThrow(/AUTH_PASSWORD/);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("AUTH_PASSWORD", PASSWORD);
    vi.stubEnv("SESSION_SECRET", SECRET);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("rejects a wrong password with 401 after a delay and sets no cookie", async () => {
    const pending = POST(loginRequest("wrong", freshIp()));
    let settled = false;
    void pending.then(() => (settled = true));

    await vi.advanceTimersByTimeAsync(400);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(200);

    const response = await pending;
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("sets a valid session cookie for the right password", async () => {
    const response = await post(loginRequest(PASSWORD, freshIp()));
    expect(response.status).toBe(200);

    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=lax/i);
    expect(cookie).toMatch(/Max-Age=2592000/);

    const token = cookie.split(";")[0].split("=")[1];
    expect(await verifySessionToken(token, { secret: SECRET })).toBe(true);
  });

  it("answers 429 after 5 failures from one IP, even with the right password", async () => {
    const ip = freshIp();
    for (let i = 0; i < 5; i++) {
      expect((await post(loginRequest("wrong", ip))).status).toBe(401);
    }
    const blocked = await post(loginRequest(PASSWORD, ip));
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);

    // Another IP is not affected.
    expect((await post(loginRequest(PASSWORD, freshIp()))).status).toBe(200);
  });

  it("rejects a malformed body with 400", async () => {
    const request = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "X-Forwarded-For": freshIp() },
      body: "not json",
    });
    expect((await post(request)).status).toBe(400);
  });
});
