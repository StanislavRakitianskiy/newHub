import { createHash, timingSafeEqual } from "node:crypto";

// Constant-time string comparison. Hashing first gives equal-length buffers,
// so the comparison time does not depend on the length or content of either value.
export function safeEqual(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a).digest();
  const digestB = createHash("sha256").update(b).digest();
  return timingSafeEqual(digestA, digestB);
}
