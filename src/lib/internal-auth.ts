import { createHash, timingSafeEqual } from "node:crypto";

export const INTERNAL_SECRET_HEADER = "x-internal-secret";

// Hashing first gives equal-length buffers, so the comparison time does not
// depend on the length or content of the provided value.
function safeEqual(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a).digest();
  const digestB = createHash("sha256").update(b).digest();
  return timingSafeEqual(digestA, digestB);
}

// True when the request carries the expected X-Internal-Secret (calls from n8n).
export function isInternalRequest(request: Request): boolean {
  const expected = process.env.INTERNAL_API_SECRET;
  if (!expected) {
    console.error("INTERNAL_API_SECRET is not set: rejecting internal API requests");
    return false;
  }
  const provided = request.headers.get(INTERNAL_SECRET_HEADER);
  if (provided === null) {
    return false;
  }
  return safeEqual(provided, expected);
}
