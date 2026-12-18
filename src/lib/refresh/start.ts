import { acquireRunLock, type RunLockStore } from "./lock";

export type TriggerResult = { ok: true } | { ok: false; error: string };

// Starts the actual work for a freshly created run (the n8n webhook or the mock).
export type RunTrigger = (runId: string) => Promise<TriggerResult>;

export interface RefreshStore extends RunLockStore {
  // Marks the run failed with the given error, only if it is still running.
  failRun(id: string, error: string, now: Date): Promise<void>;
}

export type StartRefreshResult =
  | { ok: true; runId: string; alreadyRunning: boolean }
  | { ok: false; runId: string; error: string };

const UNEXPECTED_TRIGGER_ERROR = "Не вдалося запустити оновлення через внутрішню помилку сервера.";

export async function startRefresh({
  store,
  trigger,
  now = () => new Date(),
}: {
  store: RefreshStore;
  trigger: RunTrigger;
  now?: () => Date;
}): Promise<StartRefreshResult> {
  const lock = await acquireRunLock(store, now());
  if (lock.alreadyRunning) {
    return { ok: true, ...lock };
  }

  let result: TriggerResult;
  try {
    result = await trigger(lock.runId);
  } catch (error) {
    console.error("Refresh trigger failed", error);
    result = { ok: false, error: UNEXPECTED_TRIGGER_ERROR };
  }

  if (!result.ok) {
    await store.failRun(lock.runId, result.error, now());
    return { ok: false, runId: lock.runId, error: result.error };
  }
  return { ok: true, runId: lock.runId, alreadyRunning: false };
}
