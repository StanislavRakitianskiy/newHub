import { connection } from "next/server";
import { getDb } from "@/lib/mongo";

export async function GET() {
  // Opt out of prerendering: health must be checked on every request.
  await connection();

  const startedAt = Date.now();
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return Response.json(
      {
        status: "ok",
        mongo: { status: "up", latencyMs: Date.now() - startedAt },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Health check: MongoDB is unreachable", error);
    return Response.json(
      { status: "error", mongo: { status: "down" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
