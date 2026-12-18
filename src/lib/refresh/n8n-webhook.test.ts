import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callN8nWebhook, WEBHOOK_TIMEOUT_MS } from "./n8n-webhook";

const URL = "http://n8n:5678/webhook/refresh";
const SECRET = "webhook-secret";

// A fetch that never answers on its own and rejects once its signal is aborted.
function hangingFetch(): typeof fetch {
  return vi.fn((_url: RequestInfo | URL, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () =>
        reject(new DOMException("The operation was aborted.", "AbortError")),
      );
    });
  }) as unknown as typeof fetch;
}

describe("callN8nWebhook", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("POSTs { runId } with the secret and JSON headers", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));

    const result = await callN8nWebhook("run-1", { url: URL, secret: SECRET, fetchImpl });

    expect(result).toEqual({ ok: true });
    const [calledUrl, init] = fetchImpl.mock.calls[0];
    expect(calledUrl).toBe(URL);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "X-Webhook-Secret": SECRET, "Content-Type": "application/json" });
    expect(JSON.parse(init.body)).toEqual({ runId: "run-1" });
  });

  it("fails with a clear message when n8n answers with an error status", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("nope", { status: 500 }));

    const result = await callN8nWebhook("run-1", { url: URL, secret: SECRET, fetchImpl });

    expect(result).toEqual({ ok: false, error: expect.stringContaining("HTTP 500") });
  });

  it("fails with a clear message when n8n is unreachable", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("fetch failed"));

    const result = await callN8nWebhook("run-1", { url: URL, secret: SECRET, fetchImpl });

    expect(result).toEqual({ ok: false, error: expect.stringContaining("недоступний") });
  });

  it("gives up after 10 seconds", async () => {
    vi.useFakeTimers();
    const pending = callN8nWebhook("run-1", { url: URL, secret: SECRET, fetchImpl: hangingFetch() });
    let settled = false;
    void pending.then(() => (settled = true));

    await vi.advanceTimersByTimeAsync(WEBHOOK_TIMEOUT_MS - 1);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);

    expect(await pending).toEqual({ ok: false, error: expect.stringContaining("не відповів за 10 с") });
  });

  it("does not call n8n when the URL or the secret is not configured", async () => {
    const fetchImpl = vi.fn();

    const result = await callN8nWebhook("run-1", { url: "", secret: SECRET, fetchImpl });

    expect(result.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
