import Link from "next/link";

// Body of the 404 page: used by src/app/not-found.tsx and src/app/(app)/not-found.tsx.
export function NotFoundView() {
  return (
    <main className="flex flex-col items-start gap-4">
      <p className="text-sm font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
        404
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
        Сторінку не знайдено
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">Такої сторінки чи відділення немає.</p>
      <Link
        href="/"
        className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        На головну
      </Link>
    </main>
  );
}
