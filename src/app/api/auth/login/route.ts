import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientIp } from "@/lib/auth/client-ip";
import { isPasswordCorrect } from "@/lib/auth/password";
import { loginLimiter } from "@/lib/auth/rate-limit";
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from "@/lib/auth/session";

const FAILURE_DELAY_MS = 500;
const NO_STORE = { "Cache-Control": "no-store" };

const bodySchema = z.object({
  password: z.string().min(1).max(1024),
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Exchanges the single site password for a session cookie.
export async function POST(request: Request) {
  const ip = getClientIp(request.headers);

  const retryAfterMs = loginLimiter.retryAfterMs(ip);
  if (retryAfterMs > 0) {
    const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);
    return NextResponse.json(
      { error: "Too many failed attempts", retryAfterSeconds },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(retryAfterSeconds) } },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400, headers: NO_STORE });
  }

  let correct: boolean;
  try {
    correct = isPasswordCorrect(parsed.data.password);
  } catch (error) {
    console.error("Login is unavailable", error);
    return NextResponse.json({ error: "Login is not configured" }, { status: 500, headers: NO_STORE });
  }

  if (!correct) {
    // Recorded before the delay, so parallel guesses are counted immediately.
    loginLimiter.recordFailure(ip);
    await sleep(FAILURE_DELAY_MS);
    return NextResponse.json({ error: "Wrong password" }, { status: 401, headers: NO_STORE });
  }

  let token: string;
  try {
    token = await createSessionToken();
  } catch (error) {
    console.error("Cannot create a session", error);
    return NextResponse.json({ error: "Login is not configured" }, { status: 500, headers: NO_STORE });
  }

  loginLimiter.reset(ip);
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
