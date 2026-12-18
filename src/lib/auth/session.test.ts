import { describe, expect, it } from "vitest";
import { SESSION_MAX_AGE_SECONDS, createSessionToken, verifySessionToken } from "./session";

const SECRET = "test-secret-0123456789abcdefghijklmnop";
const OTHER_SECRET = "other-secret-0123456789abcdefghijklmno";
const DAY_MS = 24 * 60 * 60 * 1000;

describe("session token", () => {
  it("is valid right after creation", async () => {
    const token = await createSessionToken({ secret: SECRET });
    expect(await verifySessionToken(token, { secret: SECRET })).toBe(true);
  });

  it("lasts 30 days", async () => {
    const issuedAt = new Date("2026-01-01T00:00:00Z");
    const token = await createSessionToken({ secret: SECRET, now: issuedAt });
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    expect(payload.exp - payload.iat).toBe(SESSION_MAX_AGE_SECONDS);
    expect(SESSION_MAX_AGE_SECONDS).toBe(30 * 24 * 60 * 60);

    const day29 = new Date(issuedAt.getTime() + 29 * DAY_MS);
    expect(await verifySessionToken(token, { secret: SECRET, now: day29 })).toBe(true);
  });

  it("is rejected once expired", async () => {
    const issuedAt = new Date(Date.now() - 31 * DAY_MS);
    const token = await createSessionToken({ secret: SECRET, now: issuedAt });
    expect(await verifySessionToken(token, { secret: SECRET })).toBe(false);
  });

  it("is rejected when signed with another secret", async () => {
    const token = await createSessionToken({ secret: OTHER_SECRET });
    expect(await verifySessionToken(token, { secret: SECRET })).toBe(false);
  });

  it("is rejected when tampered with", async () => {
    const token = await createSessionToken({ secret: SECRET });
    const [header, payload, signature] = token.split(".");
    const forged = JSON.parse(Buffer.from(payload, "base64url").toString());
    forged.exp += 365 * 24 * 60 * 60;
    const forgedPayload = Buffer.from(JSON.stringify(forged)).toString("base64url");
    expect(await verifySessionToken(`${header}.${forgedPayload}.${signature}`, { secret: SECRET })).toBe(
      false,
    );
  });

  it("rejects an unsigned token and garbage", async () => {
    // alg "none" token built by hand: jose never produces one.
    const header = Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url");
    const body = Buffer.from(
      JSON.stringify({ sub: "owner", iss: "news-hub", exp: Math.floor(Date.now() / 1000) + 3600 }),
    ).toString("base64url");
    expect(await verifySessionToken(`${header}.${body}.`, { secret: SECRET })).toBe(false);
    expect(await verifySessionToken("not-a-jwt", { secret: SECRET })).toBe(false);
  });

  it("throws when the secret is missing or too short", async () => {
    await expect(createSessionToken({ secret: "short" })).rejects.toThrow(/SESSION_SECRET/);
    await expect(verifySessionToken("x", { secret: "" })).rejects.toThrow(/SESSION_SECRET/);
  });
});
