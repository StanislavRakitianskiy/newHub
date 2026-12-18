// Shared by the server and the browser: no imports of server-only modules here.

export type RefreshRunStatus = "running" | "done" | "failed";

export interface RefreshProgress {
  done: number;
  total: number;
}

export interface RefreshStats {
  found: number;
  new: number;
  summarized: number;
  skipped: number;
  errors: number;
}

// A run still "running" after this long is considered hung (docs/ARCHITECTURE.md).
export const STUCK_RUN_AFTER_MS = 15 * 60 * 1000;

// Stored in refresh_runs.error for a run that hung and was closed by the lock.
export const RUN_TIMEOUT_ERROR = "timeout";

export function isRunStuck(startedAt: Date, now: Date): boolean {
  return now.getTime() - startedAt.getTime() > STUCK_RUN_AFTER_MS;
}

// GET /api/refresh/status. All run fields are null when there has been no run yet.
export interface RefreshStatusResponse {
  runId: string | null;
  status: RefreshRunStatus | null;
  progress: RefreshProgress | null;
  stats: RefreshStats | null;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
  // finishedAt of the latest successful run.
  lastSuccessAt: string | null;
  // No successful run within siteConfig.staleAfterHours.
  stale: boolean;
}

// POST /api/refresh, 200.
export interface StartRefreshResponse {
  runId: string;
  status: "running";
  alreadyRunning: boolean;
}

// POST /api/refresh, 502 / 500.
export interface RefreshErrorResponse {
  error: string;
  runId?: string;
}
