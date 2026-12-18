"use client";

import { useState, type FormEvent } from "react";

// Only same-origin paths are allowed as the post-login target (no open redirect).
function safeNextPath(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) {
    return next;
  }
  return "/";
}

function minutesWord(minutes: number): string {
  const lastTwo = minutes % 100;
  const last = minutes % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return "хвилин";
  if (last === 1) return "хвилину";
  if (last >= 2 && last <= 4) return "хвилини";
  return "хвилин";
}

async function errorMessage(response: Response): Promise<string> {
  if (response.status === 401) {
    return "Неправильний пароль.";
  }
  if (response.status === 429) {
    const body = (await response.json().catch(() => null)) as { retryAfterSeconds?: number } | null;
    const minutes = Math.max(1, Math.ceil((body?.retryAfterSeconds ?? 900) / 60));
    return `Забагато невдалих спроб. Спробуйте через ${minutes} ${minutesWord(minutes)}.`;
  }
  return "Не вдалося увійти. Спробуйте пізніше.";
}

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        // Full navigation, so the proxy sees the new cookie on the next request.
        window.location.assign(safeNextPath());
        return;
      }
      setError(await errorMessage(response));
    } catch {
      setError("Немає з'єднання із сервером.");
    }
    setPassword("");
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Пароль
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          autoFocus
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-base font-normal outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-zinc-800"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || password.length === 0}
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {pending ? "Вхід…" : "Увійти"}
      </button>
    </form>
  );
}
