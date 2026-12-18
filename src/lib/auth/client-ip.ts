// Client IP for rate limiting. We run behind exactly one trusted proxy (ngrok),
// which appends the real client address to X-Forwarded-For. Earlier entries are
// whatever the client itself sent and can be forged, so the rightmost one is used.
export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const entries = forwardedFor
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
    const last = entries.at(-1);
    if (last) {
      return last;
    }
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
