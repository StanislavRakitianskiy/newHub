import { connection } from "next/server";
import { Suspense } from "react";
import { siteConfig } from "@config/site";
import { ArticleCard } from "@/components/ArticleCard";
import { formatDateTime, formatLongDate, formatRelative, greetingFor } from "@/lib/format";
import { getLastRun, getTopNews, type RefreshRun } from "@/lib/repo/articles";

// With cacheComponents enabled, `dynamic = "force-dynamic"` is not supported:
// `await connection()` below has the same effect — the content is rendered for every request,
// while the header around it stays in the prerendered shell.
export default function HomePage() {
  return (
    <main className="flex flex-col gap-10 sm:gap-12">
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  await connection();
  const now = new Date();
  const [topNews, lastRun] = await Promise.all([getTopNews(), getLastRun()]);

  return (
    <>
      <section aria-labelledby="greeting">
        <h1
          id="greeting"
          className="text-3xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-4xl dark:text-zinc-50"
        >
          {greetingFor(now)}, {siteConfig.greetingName}!
        </h1>
        <p className="mt-2 text-lg text-zinc-500 first-letter:uppercase dark:text-zinc-400">
          <time dateTime={now.toISOString()}>{formatLongDate(now)}</time>
        </p>
      </section>

      <section aria-labelledby="top-news" className="flex flex-col gap-4">
        <h2 id="top-news" className="text-sm font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Головне за сьогодні
        </h2>
        {topNews.length > 0 ? (
          <ol className="flex flex-col gap-4 sm:gap-5">
            {topNews.map((article) => (
              <li key={article.id}>
                <ArticleCard article={article} now={now} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-2xl border border-dashed border-zinc-300 px-5 py-10 text-center text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
            Новин поки немає. Натисни «Оновити новини».
          </p>
        )}
      </section>

      <section
        aria-labelledby="refresh"
        className="flex flex-col gap-3 rounded-2xl bg-zinc-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:bg-zinc-900"
      >
        <div>
          <h2 id="refresh" className="font-semibold text-zinc-900 dark:text-zinc-100">
            Оновлення новин
          </h2>
          <LastRunInfo run={lastRun} now={now} />
        </div>
        {/* The refresh button (Prompt-7) goes here. */}
        <div data-slot="refresh-button" />
      </section>
    </>
  );
}

function LastRunInfo({ run, now }: { run: RefreshRun | null; now: Date }) {
  const className = "mt-1 text-sm text-zinc-600 dark:text-zinc-400";

  if (!run) {
    return <p className={className}>Останнє оновлення: ще не оновлювалось</p>;
  }

  if (run.status === "running" && !run.isStuck) {
    return (
      <p className={className}>
        Оновлення триває: розпочато {formatRelative(run.startedAt, now)}
      </p>
    );
  }

  const at = run.finishedAt ?? run.startedAt;
  const isStale = now.getTime() - at.getTime() > siteConfig.staleAfterHours * 60 * 60 * 1000;
  const problem =
    run.status === "failed" ? "завершилось з помилкою" : run.isStuck ? "зависло" : null;

  return (
    <p className={className}>
      Останнє оновлення:{" "}
      <time dateTime={at.toISOString()} title={formatDateTime(at)}>
        {formatDateTime(at)} ({formatRelative(at, now)})
      </time>
      {problem && <span className="text-red-600 dark:text-red-400"> — {problem}</span>}
      {!problem && isStale && <span> — дані могли застаріти</span>}
    </p>
  );
}

function HomeSkeleton() {
  const bar = "animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800";
  return (
    <div aria-busy="true" aria-label="Завантаження" className="flex flex-col gap-10 sm:gap-12">
      <div className="flex flex-col gap-3">
        <div className={`${bar} h-9 w-3/4`} />
        <div className={`${bar} h-6 w-1/2`} />
      </div>
      <div className="flex flex-col gap-4">
        <div className={`${bar} h-4 w-40`} />
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${bar} h-48 rounded-2xl`} />
        ))}
      </div>
    </div>
  );
}
