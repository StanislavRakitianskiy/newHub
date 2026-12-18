import { isRunStuck } from "./types";

export interface RunningRun {
  id: string;
  startedAt: Date;
}

// Storage behind the refresh lock. The Mongo implementation is in src/lib/repo/refresh-runs.ts.
export interface RunLockStore {
  findRunning(): Promise<RunningRun | null>;
  // Marks the run failed with RUN_TIMEOUT_ERROR, only if it is still running.
  expireRun(id: string, now: Date): Promise<void>;
  // Inserts a new running run and returns its id; null when another running run already exists
  // (a unique partial index on { status: "running" } makes this atomic).
  insertRunning(now: Date): Promise<string | null>;
}

export interface AcquireResult {
  runId: string;
  alreadyRunning: boolean;
}

const MAX_ATTEMPTS = 3;

// Returns the run that is going on right now, or starts a new one.
// - a running run younger than STUCK_RUN_AFTER_MS is reused (alreadyRunning: true);
// - an older one is closed as failed ("timeout") and a new run is created.
export async function acquireRunLock(store: RunLockStore, now: Date): Promise<AcquireResult> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const running = await store.findRunning();
    if (running) {
      if (!isRunStuck(running.startedAt, now)) {
        return { runId: running.id, alreadyRunning: true };
      }
      await store.expireRun(running.id, now);
    }

    const runId = await store.insertRunning(now);
    if (runId !== null) {
      return { runId, alreadyRunning: false };
    }
    // Another request created a run between findRunning() and insertRunning(): look again.
  }
  throw new Error("Could not acquire the refresh lock");
}
