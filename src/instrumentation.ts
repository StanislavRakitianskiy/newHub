// Runs once when a Next.js server instance starts.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }
  const { ensureIndexes } = await import("@/lib/db");
  // Do not block the server start: a missing index is not fatal, MongoDB may come up later.
  ensureIndexes().catch((error) => {
    console.error("Failed to ensure MongoDB indexes", error);
  });
}
