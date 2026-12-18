"use server";

import { ArticleCard } from "@/components/ArticleCard";
import type { LoadMoreResult } from "@/components/LoadMoreArticles";
import { getArticles, InvalidCursorError } from "@/lib/repo/articles";
import { getSection, SECTION_PAGE_SIZE } from "@/lib/sections";

// Next page of a section feed, rendered on the server. Reachable only with a session (src/proxy.ts).
// Arguments come from the client: everything is checked against config/sections.ts.
export async function loadMoreArticles(
  sectionId: string,
  tabId: string | null,
  cursor: string,
): Promise<LoadMoreResult> {
  const section = typeof sectionId === "string" ? getSection(sectionId) : undefined;
  const tab = tabId === null ? undefined : section?.tabs.find((t) => t.id === tabId);
  if (
    !section ||
    (tabId !== null && !tab) ||
    (tabId === null && section.tabs.length > 0) ||
    typeof cursor !== "string"
  ) {
    return { ok: false };
  }

  try {
    const page = await getArticles({
      sectionId: section.id,
      tabId: tab?.id,
      limit: SECTION_PAGE_SIZE,
      cursor,
    });
    const now = new Date();
    return {
      ok: true,
      nextCursor: page.nextCursor,
      items: page.items.map((article) => (
        <ArticleCard key={article.id} article={article} now={now} contextTitle={tab?.title} />
      )),
    };
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      return { ok: false };
    }
    throw error;
  }
}
