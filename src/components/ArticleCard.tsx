import type { Article } from "@/lib/repo/articles";
import { formatDateTime, formatRelative } from "@/lib/format";
import { getSourceName } from "@/lib/sources";

const MAX_TAGS = 3;

interface ArticleCardProps {
  article: Article;
  // Reference time for "3 год тому"; pass one value for the whole page.
  now: Date;
  // h3 under a "Головне за сьогодні"-style h2; h2 when the page has no intermediate heading.
  headingLevel?: 2 | 3;
  // Title of the tab the card is shown on: tags and a source name that only repeat it are hidden.
  contextTitle?: string;
}

function words(text: string): string[] {
  return text
    .toLocaleLowerCase("uk")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

// "Челсі" and "ФК Челсі (заглушка)" both repeat the tab "ФК Челсі"; "АПЛ" does not.
function repeatsTitle(text: string, title: string): boolean {
  const textWords = words(text);
  const titleWords = words(title);
  if (textWords.length === 0 || titleWords.length === 0) return false;
  const textSet = new Set(textWords);
  const titleSet = new Set(titleWords);
  return textWords.every((w) => titleSet.has(w)) || titleWords.every((w) => textSet.has(w));
}

// One summarized post: source, publication time, Ukrainian title and summary, tags, link to the original.
export function ArticleCard({ article, now, headingLevel = 3, contextTitle }: ArticleCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const sourceName = getSourceName(article.sourceId);
  const showSource = !contextTitle || !repeatsTitle(sourceName, contextTitle);
  const tags = article.tags
    .filter((tag) => !contextTitle || !repeatsTitle(tag, contextTitle))
    .slice(0, MAX_TAGS);

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/60">
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-zinc-500 dark:text-zinc-400">
        {showSource && (
          <>
            <span className="font-medium text-zinc-700 dark:text-zinc-300">{sourceName}</span>
            <span aria-hidden="true">·</span>
          </>
        )}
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        {tags.length > 0 && (
          <ul aria-label="Теги" className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-900 dark:text-zinc-100 dark:decoration-zinc-600 dark:hover:decoration-zinc-100"
        >
          Читати оригінал
          <span aria-hidden="true">↗</span>
          <span className="sr-only">(відкриється в новій вкладці)</span>
        </a>
      </div>
    </article>
  );
}
