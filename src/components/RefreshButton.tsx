"use client";

import { pluralUk } from "@/lib/format";
import { useRefresh, type RefreshState } from "./RefreshProvider";

type Variant = "full" | "compact";

function progressLabel(progress: RefreshState["progress"]): string {
  return progress && progress.total > 0
    ? `Оновлюємо… ${progress.done}/${progress.total}`
    : "Оновлюємо…";
}

function completedLabel(count: number): string {
  if (count === 0) {
    return "Готово: нових постів немає";
  }
  return `Готово: ${count} ${pluralUk(count, "новий пост", "нові пости", "нових постів")}`;
}

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 animate-spin">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d="M20 11a8 8 0 0 0-14.9-3.9L4 8.5" />
      <path d="M4 4v4.5h4.5" />
      <path d="M4 13a8 8 0 0 0 14.9 3.9l1.1-1.4" />
      <path d="M20 20v-4.5h-4.5" />
    </svg>
  );
}

function toneClasses({ busy, error, stale }: RefreshState): string {
  if (busy) {
    return "cursor-wait bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300";
  }
  if (error) {
    return "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400";
  }
  if (stale) {
    return "bg-amber-500 text-amber-950 ring-2 ring-amber-300 hover:bg-amber-400 dark:ring-amber-700";
  }
  return "bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
}

// "Оновити новини": starts a refresh run and shows its progress.
// "full" sits in the "Оновлення новин" block of the home page, "compact" in the header.
export function RefreshButton({ variant }: { variant: Variant }) {
  const state = useRefresh();
  const { busy, progress, completedNewCount, error, stale, start } = state;

  const message = error
    ? { text: error, className: "text-red-700 dark:text-red-400" }
    : completedNewCount !== null
      ? { text: completedLabel(completedNewCount), className: "text-emerald-700 dark:text-emerald-400" }
      : stale
        ? { text: "Новини застаріли", className: "font-medium text-amber-700 dark:text-amber-400" }
        : null;

  const buttonBase =
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-wait";

  if (variant === "compact") {
    const label = busy
      ? progress && progress.total > 0
        ? `${progress.done}/${progress.total}`
        : "…"
      : error
        ? "Ще раз"
        : "Оновити";
    return (
      <>
        <button
          type="button"
          onClick={start}
          disabled={busy}
          aria-busy={busy}
          title={message?.text ?? "Оновити новини"}
          aria-label={busy ? progressLabel(progress) : error ? "Спробувати ще раз" : "Оновити новини"}
          className={`${buttonBase} px-3 py-1.5 text-sm tabular-nums ${toneClasses(state)}`}
        >
          {busy ? <Spinner /> : <RefreshIcon />}
          <span>{label}</span>
        </button>
        {/* The full variant on the home page shows the message; here it is for screen readers only. */}
        <span className="sr-only" aria-live="polite">
          {message?.text ?? ""}
        </span>
      </>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={start}
        disabled={busy}
        aria-busy={busy}
        className={`${buttonBase} px-5 py-2.5 tabular-nums ${toneClasses(state)}`}
      >
        {busy ? <Spinner /> : <RefreshIcon />}
        {busy ? progressLabel(progress) : error ? "Спробувати ще раз" : "Оновити новини"}
      </button>
      <p aria-live="polite" className={`min-h-5 max-w-xs text-sm sm:text-right ${message?.className ?? ""}`}>
        {message?.text}
      </p>
    </div>
  );
}
