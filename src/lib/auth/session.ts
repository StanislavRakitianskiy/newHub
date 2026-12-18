import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "newshub_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

const ALGORITHM = "HS256";
const ISSUER = "news-hub";
const SUBJECT = "owner";
const MIN_SECRET_LENGTH = 32;

type SessionOptions = {
  // Defaults to process.env.SESSION_SECRET.
  secret?: string;
  // Clock override, for tests.
  now?: Date;
};

function getKey(secret = process.env.SESSION_SECRET): Uint8Array {
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET must be set and at least ${MIN_SECRET_LENGTH} characters long`);
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(options: SessionOptions = {}): Promise<string> {
  const key = getKey(options.secret);
  const nowSeconds = Math.floor((options.now ?? new Date()).getTime() / 1000);
  return new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuer(ISSUER)
    .setSubject(SUBJECT)
    .setIssuedAt(nowSeconds)
    .setExpirationTime(nowSeconds + SESSION_MAX_AGE_SECONDS)
    .sign(key);
}

// True only for a token signed with our secret, issued by us and not expired.
// A missing or too short secret throws: that is a server misconfiguration, not a bad token.
export async function verifySessionToken(
  token: string,
  options: SessionOptions = {},
): Promise<boolean> {
  const key = getKey(options.secret);
  try {
    await jwtVerify(token, key, {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      subject: SUBJECT,
      currentDate: options.now,
    });
    return true;
  } catch {
    return false;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
