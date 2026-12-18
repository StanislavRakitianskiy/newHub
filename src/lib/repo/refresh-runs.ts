import { ObjectId } from "mongodb";
import { COLLECTIONS, ensureRefreshRunIndexes, getDb, isDuplicateKeyError } from "@/lib/db";
import { isStale } from "@/lib/format";
import type { RefreshStore } from "@/lib/refresh/start";
import {
  RUN_TIMEOUT_ERROR,
  STUCK_RUN_AFTER_MS,
  type RefreshProgress,
  type RefreshStats,
  type RefreshStatusResponse,
} from "@/lib/refresh/types";
import type { RefreshRunDoc } from "./articles";

export const ZERO_STATS: RefreshStats = { found: 0, new: 0, summarized: 0, skipped: 0, errors: 0 };

async function runsCollection() {
  return (await getDb()).collection<RefreshRunDoc>(COLLECTIONS.refreshRuns);
}

// The unique "single running run" index must exist before the lock relies on it.
// instrumentation.ts creates it too, but without waiting (MongoDB may come up later).
let indexesReady: Promise<void> | undefined;
function ensureIndexesOnce(): Promise<void> {
  indexesReady ??= ensureRefreshRunIndexes().catch((error) => {
    indexesReady = undefined;
    throw error;
  });
  return indexesReady;
}

// Every write below touches only a run that is still "running": a run closed by the lock
// (timeout) cannot be brought back by a late update from n8n or the mock.
function runningFilter(id: string) {
  return { _id: new ObjectId(id), status: "running" as const };
}

async function failRunningRun(id: string, error: string, now: Date): Promise<void> {
  const runs = await runsCollection();
  await runs.updateOne(runningFilter(id), {
    $set: { status: "failed", error, finishedAt: now },
  });
}

export const mongoRefreshStore: RefreshStore = {
  async findRunning() {
    const runs = await runsCollection();
    const doc = await runs.findOne(
      { status: "running" },
      { sort: { startedAt: -1 }, projection: { startedAt: 1 } },
    );
    return doc ? { id: doc._id.toHexString(), startedAt: doc.startedAt } : null;
  },

  async expireRun(id, now) {
    await failRunningRun(id, RUN_TIMEOUT_ERROR, now);
  },

  async insertRunning(now) {
    await ensureIndexesOnce();
    const runs = await runsCollection();
    try {
      const result = await runs.insertOne({
        _id: new ObjectId(),
        status: "running",
        startedAt: now,
        progress: { done: 0, total: 0 },
        stats: { ...ZERO_STATS },
      });
      return result.insertedId.toHexString();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        return null;
      }
      throw error;
    }
  },

  failRun: failRunningRun,
};

export async function isRunRunning(id: string): Promise<boolean> {
  const runs = await runsCollection();
  return (await runs.countDocuments(runningFilter(id), { limit: 1 })) > 0;
}

export async function updateRunProgress(
  id: string,
  progress: RefreshProgress,
  stats?: RefreshStats,
): Promise<boolean> {
  const runs = await runsCollection();
  const result = await runs.updateOne(runningFilter(id), {
    $set: { progress, ...(stats && { stats }) },
  });
  return result.matchedCount > 0;
}

export async function finishRun(id: string, stats: RefreshStats, now: Date): Promise<void> {
  const runs = await runsCollection();
  await runs.updateOne(runningFilter(id), {
    $set: { status: "done", stats, finishedAt: now },
  });
}

export { failRunningRun as failRun };

// The latest run for GET /api/refresh/status. Hung runs are closed as failed ("timeout") first,
// so the UI stops polling them and offers a new attempt.
export async function getRefreshStatus(now = new Date()): Promise<RefreshStatusResponse> {
  const runs = await runsCollection();
  await runs.updateMany(
    { status: "running", startedAt: { $lt: new Date(now.getTime() - STUCK_RUN_AFTER_MS) } },
    { $set: { status: "failed", error: RUN_TIMEOUT_ERROR, finishedAt: now } },
  );
  const latest = await runs.findOne({}, { sort: { startedAt: -1 } });

  const lastSuccess = await runs.findOne(
    { status: "done", finishedAt: { $exists: true } },
    { sort: { finishedAt: -1 }, projection: { finishedAt: 1 } },
  );
  const lastSuccessAt = lastSuccess?.finishedAt ?? null;

  return {
    runId: latest?._id.toHexString() ?? null,
    status: latest?.status ?? null,
    progress: latest?.progress ?? null,
    stats: latest?.stats ?? null,
    startedAt: latest?.startedAt.toISOString() ?? null,
    finishedAt: latest?.finishedAt?.toISOString() ?? null,
    error: latest?.error ?? null,
    lastSuccessAt: lastSuccessAt?.toISOString() ?? null,
    stale: lastSuccessAt === null || isStale(lastSuccessAt, now),
  };
}
