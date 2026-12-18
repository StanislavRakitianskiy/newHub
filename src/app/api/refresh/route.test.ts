import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRefreshStore } from "@/lib/refresh/memory-store.test-helper";

const store = new MemoryRefreshStore();

vi.mock("@/lib/repo/refresh-runs", () => ({ mongoRefreshStore: store }));

const { POST } = await import("./route");

describe("POST /api/refresh", () => {
  beforeEach(() => {
    store.runs.clear();
    vi.stubEnv("MOCK_N8N", "false");
    vi.stubEnv("N8N_WEBHOOK_URL", "http://n8n:5678/webhook/refresh");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "webhook-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("starts a run once; a second click gets the same run with alreadyRunning", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const first = await POST();
    const firstBody = await first.json();
    expect(first.status).toBe(200);
    expect(firstBody).toEqual({ runId: expect.any(String), status: "running", alreadyRunning: false });

    const second = await POST();
    expect(await second.json()).toEqual({
      runId: firstBody.runId,
      status: "running",
      alreadyRunning: true,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("answers 502 in Ukrainian and fails the run when n8n is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toMatch(/n8n.*недоступний/);
    expect(store.runs.get(body.runId)).toMatchObject({ status: "failed", error: body.error });
    expect(store.running()).toHaveLength(0);
  });
});
