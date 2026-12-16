export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">News Hub працює</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Стан сервісів:{" "}
        <a href="/api/health" className="underline underline-offset-4">
          /api/health
        </a>
      </p>
    </main>
  );
}
