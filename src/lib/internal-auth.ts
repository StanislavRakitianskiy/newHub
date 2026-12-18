import { safeEqual } from "@/lib/safe-equal";

export const INTERNAL_SECRET_HEADER = "x-internal-secret";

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
