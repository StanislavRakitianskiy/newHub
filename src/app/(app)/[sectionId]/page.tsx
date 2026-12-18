import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sectionsConfig } from "@config/sections";
import { ArticleCard } from "@/components/ArticleCard";
import { FreshnessNote } from "@/components/FreshnessNote";
import { LoadMoreArticles } from "@/components/LoadMoreArticles";
import { SectionTabs } from "@/components/SectionTabs";
import type { Section } from "@/lib/config";
import { getArticles, getLastRun } from "@/lib/repo/articles";
import { getSection, resolveTab, SECTION_PAGE_SIZE } from "@/lib/sections";
import { loadMoreArticles } from "./actions";

// Every section from config/sections.ts is known at build time; any other id is a 404.
export function generateStaticParams() {
  return sectionsConfig.sections.map((section) => ({ sectionId: section.id }));
}

export async function generateMetadata({ params }: PageProps<"/[sectionId]">): Promise<Metadata> {
  const section = getSection((await params).sectionId);
  return section ? { title: `${section.title} · News Hub` } : {};
}

// The heading (and the tab bar as a fallback) is in the prerendered shell;
// the feed depends on ?tab=… and the database, so it streams in per request.
export default async function SectionPage({ params, searchParams }: PageProps<"/[sectionId]">) {
  const section = getSection((await params).sectionId);
  if (!section) {
    notFound();
  }

  return (
    <main className="flex flex-col gap-6 sm:gap-8">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
        {section.title}
      </h1>
      <Suspense fallback={<SectionSkeleton section={section} />}>
        <SectionContent section={section} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SectionContent({
  section,
  searchParams,
}: {
  section: Section;
  searchParams: PageProps<"/[sectionId]">["searchParams"];
}) {
  const tab = resolveTab(section, (await searchParams).tab);
  const now = new Date();
  const [page, lastRun] = await Promise.all([
    getArticles({ sectionId: section.id, tabId: tab?.id, limit: SECTION_PAGE_SIZE }),
    getLastRun(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {tab && <SectionTabs section={section} activeTabId={tab.id} />}
        <FreshnessNote run={lastRun} now={now} />
      </div>

      {page.items.length > 0 ? (
        <section aria-label={tab ? tab.title : "Стрічка новин"} className="flex flex-col gap-4 sm:gap-5">
          {page.items.map((article) => (
            <ArticleCard key={article.id} article={article} now={now} contextTitle={tab?.title} />
          ))}
          {page.nextCursor && (
            // Keyed by tab: switching tabs starts the "Показати ще" pages over.
            <LoadMoreArticles
              key={tab?.id ?? section.id}
              loadMore={loadMoreArticles.bind(null, section.id, tab?.id ?? null)}
              initialCursor={page.nextCursor}
            />
          )}
        </section>
      ) : (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-5 py-10 text-center text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          {tab ? `У вкладці «${tab.title}» поки немає новин.` : "У цьому відділенні поки немає новин."}
          <br />
          Натисни «Оновити новини», щоб їх зібрати.
        </p>
      )}
    </div>
  );
}

function SectionSkeleton({ section }: { section: Section }) {
  const bar = "animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800";
  return (
    <div aria-busy="true" aria-label="Завантаження" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {section.tabs.length > 0 && <SectionTabs section={section} activeTabId={null} />}
        <div className={`${bar} h-5 w-40`} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${bar} h-56 rounded-2xl`} />
      ))}
    </div>
  );
}
