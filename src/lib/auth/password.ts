import { safeEqual } from "@/lib/safe-equal";

// Compares the submitted password with AUTH_PASSWORD in constant time.
// An unset AUTH_PASSWORD throws: logging in must never succeed by accident.
export function isPasswordCorrect(provided: string, expected = process.env.AUTH_PASSWORD): boolean {
  if (!expected) {
    throw new Error("AUTH_PASSWORD is not set");
  }
  return safeEqual(provided, expected);
}
