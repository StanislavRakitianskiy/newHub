"use client";

import { Fragment, useState, useTransition, type ReactNode } from "react";

export type LoadMoreResult =
  | { ok: true; items: ReactNode; nextCursor: string | null }
  | { ok: false };

interface LoadMoreArticlesProps {
  // Server action bound to the section and tab; returns the next page of rendered cards.
  loadMore: (cursor: string) => Promise<LoadMoreResult>;
  initialCursor: string;
}

// Appends the next pages of a feed below the server-rendered first page.
export function LoadMoreArticles({ loadMore, initialCursor }: LoadMoreArticlesProps) {
  const [pages, setPages] = useState<ReactNode[]>([]);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [failed, setFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (cursor === null) return;
    setFailed(false);
    startTransition(async () => {
      try {
        const result = await loadMore(cursor);
        if (!result.ok) {
          setFailed(true);
          return;
        }
        setPages((previous) => [...previous, result.items]);
        setCursor(result.nextCursor);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <>
      {pages.map((items, index) => (
        <Fragment key={index}>{items}</Fragment>
      ))}

      {cursor !== null && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            onClick={handleClick}
            disabled={isPending}
            className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:cursor-wait disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {isPending ? "Завантаження…" : "Показати ще"}
          </button>
          {failed && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              Не вдалося завантажити новини. Спробуй ще раз.
            </p>
          )}
        </div>
      )}
    </>
  );
}
