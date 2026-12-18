"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useRef, useState, type ReactNode } from "react";
import useSWR from "swr";
import {
  RUN_TIMEOUT_ERROR,
  type RefreshErrorResponse,
  type RefreshProgress,
  type RefreshStatusResponse,
  type StartRefreshResponse,
} from "@/lib/refresh/types";

const STATUS_URL = "/api/refresh/status";
const POLL_INTERVAL_MS = 3000;

export interface RefreshState {
  // A start request is in flight or the latest run is "running".
  busy: boolean;
  progress: RefreshProgress | null;
  // Set when a run this tab was watching finished successfully: number of new posts.
  completedNewCount: number | null;
  // Why the start or the latest run failed, ready to show.
  error: string | null;
  // No successful run within staleAfterHours.
  stale: boolean;
  start: () => void;
}

const RefreshContext = createContext<RefreshState | null>(null);

export function useRefresh(): RefreshState {
  const value = use(RefreshContext);
  if (!value) {
    throw new Error("useRefresh() must be used inside <RefreshProvider>");
  }
  return value;
}

async function fetchStatus(url: string): Promise<RefreshStatusResponse> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Status request failed: HTTP ${response.status}`);
  }
  return response.json();
}

function describeRunError(error: string | null): string {
  if (error === RUN_TIMEOUT_ERROR) {
    return "Оновлення зависло і було зупинене через 15 хвилин.";
  }
  return error ?? "Оновлення завершилося з помилкою.";
}

// One status poller for every refresh button on the page (the header and the home page),
// so they show the same state and the page is refreshed once when a run is done.
export function RefreshProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  // The run whose end this tab is waiting for: started here, or found running.
  const watchedRunId = useRef<string | null>(null);
  // Synchronous guard against a double click before React re-renders the disabled button.
  const startInFlight = useRef(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [completedNewCount, setCompletedNewCount] = useState<number | null>(null);

  const { data, mutate } = useSWR(STATUS_URL, fetchStatus, {
    // Poll only while a run is going on.
    refreshInterval: (latest) => (latest?.status === "running" ? POLL_INTERVAL_MS : 0),
    onSuccess(latest) {
      if (latest.status === "running") {
        watchedRunId.current = latest.runId;
        return;
      }
      if (latest.runId !== null && latest.runId === watchedRunId.current) {
        watchedRunId.current = null;
        if (latest.status === "done") {
          setCompletedNewCount(latest.stats?.new ?? 0);
          // Re-render the server components: new posts appear without a reload.
          router.refresh();
        }
      }
    },
  });

  const running = data?.status === "running";

  async function start() {
    if (startInFlight.current || running) {
      return;
    }
    startInFlight.current = true;
    setStarting(true);
    setStartError(null);
    setCompletedNewCount(null);
    try {
      const response = await fetch("/api/refresh", { method: "POST" });
      const body = (await response.json().catch(() => null)) as
        | StartRefreshResponse
        | RefreshErrorResponse
        | null;
      if (response.ok && body && "runId" in body && !("error" in body)) {
        watchedRunId.current = body.runId;
      } else {
        setStartError(
          body && "error" in body ? body.error : `Не вдалося запустити оновлення (HTTP ${response.status}).`,
        );
      }
    } catch {
      setStartError("Немає з'єднання з сервером. Перевір інтернет і спробуй ще раз.");
    } finally {
      // Picks up the new run; refreshInterval then keeps polling while it is running.
      await mutate().catch(() => {});
      startInFlight.current = false;
      setStarting(false);
    }
  }

  const value: RefreshState = {
    busy: starting || running,
    progress: running ? (data?.progress ?? null) : null,
    completedNewCount,
    error: starting || running
      ? null
      : (startError ?? (data?.status === "failed" ? describeRunError(data.error) : null)),
    stale: !running && data?.stale === true,
    start: () => void start(),
  };

  return <RefreshContext value={value}>{children}</RefreshContext>;
}
