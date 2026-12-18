import type { RefreshStore } from "./start";
import { RUN_TIMEOUT_ERROR, type RefreshRunStatus } from "./types";

export interface MemoryRun {
  status: RefreshRunStatus;
  startedAt: Date;
  finishedAt?: Date;
  error?: string;
}

// Yields to the event loop, so concurrent callers interleave like real database calls.
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

// In-memory RefreshStore for tests. Like the unique partial index in MongoDB,
// it refuses to insert a second "running" run.
export class MemoryRefreshStore implements RefreshStore {
  readonly runs = new Map<string, MemoryRun>();
  private nextId = 1;

  add(run: MemoryRun): string {
    const id = `run-${this.nextId++}`;
    this.runs.set(id, { ...run });
    return id;
  }

  running(): [string, MemoryRun][] {
    return [...this.runs].filter(([, run]) => run.status === "running");
  }

  async findRunning() {
    await tick();
    const [newest] = this.running().sort(([, a], [, b]) => b.startedAt.getTime() - a.startedAt.getTime());
    return newest ? { id: newest[0], startedAt: newest[1].startedAt } : null;
  }

  async expireRun(id: string, now: Date) {
    await this.failRun(id, RUN_TIMEOUT_ERROR, now);
  }

  async insertRunning(now: Date) {
    await tick();
    if (this.running().length > 0) {
      return null;
    }
    return this.add({ status: "running", startedAt: now });
  }

  async failRun(id: string, error: string, now: Date) {
    await tick();
    const run = this.runs.get(id);
    if (run?.status === "running") {
      Object.assign(run, { status: "failed", error, finishedAt: now });
    }
  }
}
