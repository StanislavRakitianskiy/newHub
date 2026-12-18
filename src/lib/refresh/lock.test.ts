import { describe, expect, it, vi } from "vitest";
import { acquireRunLock } from "./lock";
import { MemoryRefreshStore } from "./memory-store.test-helper";
import { startRefresh } from "./start";
import { RUN_TIMEOUT_ERROR, STUCK_RUN_AFTER_MS } from "./types";

const NOW = new Date("2026-12-18T10:00:00Z");
const ago = (ms: number) => new Date(NOW.getTime() - ms);
const MINUTE = 60 * 1000;

describe("acquireRunLock", () => {
  it("creates a run when nothing is running", async () => {
    const store = new MemoryRefreshStore();
    store.add({ status: "done", startedAt: ago(60 * MINUTE), finishedAt: ago(55 * MINUTE) });
    store.add({ status: "failed", startedAt: ago(30 * MINUTE), finishedAt: ago(29 * MINUTE) });

    const result = await acquireRunLock(store, NOW);

    expect(result.alreadyRunning).toBe(false);
    expect(store.runs.get(result.runId)).toMatchObject({ status: "running", startedAt: NOW });
    expect(store.running()).toHaveLength(1);
  });

  it("returns the running run younger than 15 minutes instead of creating one", async () => {
    const store = new MemoryRefreshStore();
    const runningId = store.add({ status: "running", startedAt: ago(14 * MINUTE) });

    const result = await acquireRunLock(store, NOW);

    expect(result).toEqual({ runId: runningId, alreadyRunning: true });
    expect(store.runs.size).toBe(1);
  });

  it("treats a run of exactly 15 minutes as still running", async () => {
    const store = new MemoryRefreshStore();
    const runningId = store.add({ status: "running", startedAt: ago(STUCK_RUN_AFTER_MS) });

    expect(await acquireRunLock(store, NOW)).toEqual({ runId: runningId, alreadyRunning: true });
  });

  it("closes a run older than 15 minutes as failed (timeout) and creates a new one", async () => {
    const store = new MemoryRefreshStore();
    const stuckId = store.add({ status: "running", startedAt: ago(STUCK_RUN_AFTER_MS + 1) });

    const result = await acquireRunLock(store, NOW);

    expect(result.alreadyRunning).toBe(false);
    expect(result.runId).not.toBe(stuckId);
    expect(store.runs.get(stuckId)).toMatchObject({
      status: "failed",
      error: RUN_TIMEOUT_ERROR,
      finishedAt: NOW,
    });
    expect(store.running().map(([id]) => id)).toEqual([result.runId]);
  });

  it("creates exactly one run for concurrent requests (double click)", async () => {
    const store = new MemoryRefreshStore();

    const results = await Promise.all(Array.from({ length: 5 }, () => acquireRunLock(store, NOW)));

    const created = results.filter((r) => !r.alreadyRunning);
    expect(created).toHaveLength(1);
    expect(new Set(results.map((r) => r.runId))).toEqual(new Set([created[0].runId]));
    expect(store.runs.size).toBe(1);
  });

  it("creates exactly one run when concurrent requests all find a stuck run", async () => {
    const store = new MemoryRefreshStore();
    const stuckId = store.add({ status: "running", startedAt: ago(20 * MINUTE) });

    const results = await Promise.all(Array.from({ length: 3 }, () => acquireRunLock(store, NOW)));

    expect(store.runs.get(stuckId)?.status).toBe("failed");
    expect(store.running()).toHaveLength(1);
    expect(new Set(results.map((r) => r.runId)).size).toBe(1);
  });
});

describe("startRefresh", () => {
  it("triggers a new run once and returns its id", async () => {
    const store = new MemoryRefreshStore();
    const trigger = vi.fn().mockResolvedValue({ ok: true });

    const result = await startRefresh({ store, trigger, now: () => NOW });

    expect(result).toEqual({ ok: true, runId: expect.any(String), alreadyRunning: false });
    expect(trigger).toHaveBeenCalledExactlyOnceWith(result.runId);
  });

  it("does not trigger again while a run is going on", async () => {
    const store = new MemoryRefreshStore();
    const runningId = store.add({ status: "running", startedAt: ago(MINUTE) });
    const trigger = vi.fn();

    const result = await startRefresh({ store, trigger, now: () => NOW });

    expect(result).toEqual({ ok: true, runId: runningId, alreadyRunning: true });
    expect(trigger).not.toHaveBeenCalled();
  });

  it("marks the run failed with the trigger's error", async () => {
    const store = new MemoryRefreshStore();
    const trigger = vi.fn().mockResolvedValue({ ok: false, error: "n8n недоступний" });

    const result = await startRefresh({ store, trigger, now: () => NOW });

    expect(result).toEqual({ ok: false, runId: expect.any(String), error: "n8n недоступний" });
    expect(store.runs.get(result.runId)).toMatchObject({ status: "failed", error: "n8n недоступний" });
    expect(store.running()).toHaveLength(0);
  });

  it("marks the run failed when the trigger throws", async () => {
    const store = new MemoryRefreshStore();
    const trigger = vi.fn().mockRejectedValue(new Error("boom"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await startRefresh({ store, trigger, now: () => NOW });

    expect(result.ok).toBe(false);
    expect(store.runs.get(result.runId)?.status).toBe("failed");
    vi.restoreAllMocks();
  });
});
