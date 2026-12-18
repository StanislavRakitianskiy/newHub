import type { Article } from "@/lib/repo/articles";
import { formatDateTime, formatRelative } from "@/lib/format";
import { getSourceName } from "@/lib/sources";

interface ArticleCardProps {
  article: Article;
  // Reference time for "3 год тому"; pass one value for the whole page.
  now: Date;
  // h3 under a "Головне за сьогодні"-style h2; h2 when the page has no intermediate heading.
  headingLevel?: 2 | 3;
}

// One summarized post: Ukrainian title and summary, source, publication time, link to the original.
export function ArticleCard({ article, now, headingLevel = 3 }: ArticleCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/60">
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-zinc-500 dark:text-zinc-400">
        <span className="font-medium text-zinc-700 dark:text-zinc-300">
          {getSourceName(article.sourceId)}
        </span>
        <span aria-hidden="true">·</span>
        <time dateTime={article.publishedAt.toISOString()} title={formatDateTime(article.publishedAt)}>
          {formatRelative(article.publishedAt, now)}
        </time>
      </p>

      <Heading className="mt-2 text-xl leading-snug font-semibold tracking-tight text-balance text-zinc-900 sm:text-2xl dark:text-zinc-50">
        {article.titleUk}
      </Heading>

      <p className="mt-3 max-w-prose text-[1.0625rem] leading-relaxed text-pretty whitespace-pre-line text-zinc-700 dark:text-zinc-300">
        {article.summaryUk}
      </p>

      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-900 dark:text-zinc-100 dark:decoration-zinc-600 dark:hover:decoration-zinc-100"
      >
        Читати оригінал
        <span aria-hidden="true">↗</span>
        <span className="sr-only">(відкриється в новій вкладці)</span>
      </a>
    </article>
  );
}
