import { formatDateTime, formatRelative, isStale } from "@/lib/format";
import type { RefreshRun } from "@/lib/repo/articles";

// "Оновлено 3 год тому" above a feed; softly highlighted once the data is older than staleAfterHours.
export function FreshnessNote({ run, now }: { run: RefreshRun | null; now: Date }) {
  const muted = "text-sm text-zinc-500 dark:text-zinc-400";

  if (!run) {
    return <p className={muted}>Новини ще не оновлювались</p>;
  }

  if (run.status === "running" && !run.isStuck) {
    return <p className={muted}>Оновлення триває…</p>;
  }

  const at = run.finishedAt ?? run.startedAt;
  const stale = isStale(at, now);
  const label =
    run.status === "failed"
      ? "Оновлення не вдалося"
      : run.isStuck
        ? "Оновлення зависло"
        : "Оновлено";
  const time = (
    <time dateTime={at.toISOString()} title={formatDateTime(at)}>
      {formatRelative(at, now)}
    </time>
  );

  if (!stale) {
    return (
      <p className={muted}>
        {label} {time}
      </p>
    );
  }

  return (
    <p className="inline-flex flex-wrap items-center gap-x-2 self-start rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900/60">
      <span className="font-medium">Новини застаріли</span>
      <span aria-hidden="true">·</span>
      <span>
        {label} {time}
      </span>
    </p>
  );
}
