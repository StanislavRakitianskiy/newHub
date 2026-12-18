import type { TriggerResult } from "./start";

export const WEBHOOK_TIMEOUT_MS = 10_000;
export const WEBHOOK_SECRET_HEADER = "X-Webhook-Secret";

interface WebhookOptions {
  url?: string;
  secret?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

// Asks n8n to start the run. n8n answers right away and reports progress to refresh_runs itself.
export async function callN8nWebhook(
  runId: string,
  {
    url = process.env.N8N_WEBHOOK_URL,
    secret = process.env.N8N_WEBHOOK_SECRET,
    fetchImpl = fetch,
    timeoutMs = WEBHOOK_TIMEOUT_MS,
  }: WebhookOptions = {},
): Promise<TriggerResult> {
  if (!url || !secret) {
    console.error("N8N_WEBHOOK_URL or N8N_WEBHOOK_SECRET is not set");
    return {
      ok: false,
      error: "Оновлення не налаштоване: на сервері не задано адресу або секрет вебхука n8n.",
    };
  }

  // AbortController + setTimeout rather than AbortSignal.timeout(): works with fake timers in tests.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { [WEBHOOK_SECRET_HEADER]: secret, "Content-Type": "application/json" },
      body: JSON.stringify({ runId }),
      signal: controller.signal,
      cache: "no-store",
    });
    // The body is not needed; release the connection.
    await response.body?.cancel().catch(() => {});

    if (!response.ok) {
      console.error(`n8n webhook answered HTTP ${response.status}`);
      return {
        ok: false,
        error: `Сервіс збору новин (n8n) відповів помилкою HTTP ${response.status}. Спробуй ще раз пізніше.`,
      };
    }
    return { ok: true };
  } catch (error) {
    if (controller.signal.aborted) {
      console.error(`n8n webhook did not answer in ${timeoutMs} ms`);
      return {
        ok: false,
        error: `Сервіс збору новин (n8n) не відповів за ${Math.round(timeoutMs / 1000)} с. Спробуй ще раз пізніше.`,
      };
    }
    console.error("n8n webhook is unreachable", error);
    return {
      ok: false,
      error: "Сервіс збору новин (n8n) недоступний. Перевір, що він запущений, і спробуй ще раз.",
    };
  } finally {
    clearTimeout(timer);
  }
}
