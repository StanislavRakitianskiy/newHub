import { after } from "next/server";
import { callN8nWebhook } from "@/lib/refresh/n8n-webhook";
import { isMockN8nEnabled, runMockRefresh } from "@/lib/refresh/mock-run";
import { startRefresh, type RunTrigger } from "@/lib/refresh/start";
import type { RefreshErrorResponse, StartRefreshResponse } from "@/lib/refresh/types";
import { mongoRefreshStore } from "@/lib/repo/refresh-runs";

const NO_STORE = { "Cache-Control": "no-store" };

// MOCK_N8N=true: imitate the n8n workflow in this process, after the response is sent.
const mockTrigger: RunTrigger = async (runId) => {
  after(() => runMockRefresh(runId));
  return { ok: true };
};

// Starts a refresh run, or returns the one already in progress. The session is checked by src/proxy.ts.
export async function POST() {
  try {
    const result = await startRefresh({
      store: mongoRefreshStore,
      trigger: isMockN8nEnabled() ? mockTrigger : (runId) => callN8nWebhook(runId),
    });

    if (!result.ok) {
      return Response.json(
        { error: result.error, runId: result.runId } satisfies RefreshErrorResponse,
        { status: 502, headers: NO_STORE },
      );
    }
    return Response.json(
      {
        runId: result.runId,
        status: "running",
        alreadyRunning: result.alreadyRunning,
      } satisfies StartRefreshResponse,
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error("Cannot start a refresh run", error);
    return Response.json(
      { error: "Не вдалося запустити оновлення: база даних недоступна." } satisfies RefreshErrorResponse,
      { status: 500, headers: NO_STORE },
    );
  }
}
