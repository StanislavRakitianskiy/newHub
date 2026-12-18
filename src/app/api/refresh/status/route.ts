import { connection } from "next/server";
import type { RefreshErrorResponse } from "@/lib/refresh/types";
import { getRefreshStatus } from "@/lib/repo/refresh-runs";

const NO_STORE = { "Cache-Control": "no-store" };

// The latest refresh run. The session is checked by src/proxy.ts.
export async function GET() {
  // Opt out of prerendering: the status is read on every request.
  await connection();
  try {
    return Response.json(await getRefreshStatus(), { headers: NO_STORE });
  } catch (error) {
    console.error("Cannot read the refresh status", error);
    return Response.json(
      { error: "Не вдалося отримати стан оновлення." } satisfies RefreshErrorResponse,
      { status: 500, headers: NO_STORE },
    );
  }
}
