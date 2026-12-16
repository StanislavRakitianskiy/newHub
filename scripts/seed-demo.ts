// Inserts demo posts (demo: true) for every section, tab and the home page.
// Re-running replaces the previous demo records; real articles are never touched.
// Usage: npm run seed:demo  (inside Docker: npm run tools -- npm run seed:demo)
import { createHash } from "node:crypto";
import { sectionsConfig } from "@config/sections";
import { HOME_SECTION_ID } from "@/lib/config";
import { closeDb, COLLECTIONS, ensureIndexes, getDb } from "@/lib/db";
import type { ArticleDoc } from "@/lib/repo/articles";
import { demoPosts, type DemoPost } from "./demo-data";

const HOUR_MS = 60 * 60 * 1000;

// Fails fast if the demo data drifted from config/sections.ts.
function assertMatchesConfig(post: DemoPost): void {
  if (post.sectionId === HOME_SECTION_ID) {
    if (post.sourceId !== sectionsConfig.home.topNews.source.id) {
      throw new Error(`Demo post "${post.slug}": unknown home source "${post.sourceId}"`);
    }
    return;
  }
  const section = sectionsConfig.sections.find((s) => s.id === post.sectionId);
  if (!section) {
    throw new Error(`Demo post "${post.slug}": unknown section "${post.sectionId}"`);
  }
  if (post.tabId !== undefined && !section.tabs.some((t) => t.id === post.tabId)) {
    throw new Error(`Demo post "${post.slug}": unknown tab "${post.tabId}"`);
  }
  if (!section.sources.some((s) => s.id === post.sourceId)) {
    throw new Error(`Demo post "${post.slug}": unknown source "${post.sourceId}"`);
  }
}

function toDocument(post: DemoPost, now: number): Omit<ArticleDoc, "_id"> {
  const url = `https://example.com/demo/${post.sectionId}/${post.slug}`;
  const publishedAt = new Date(now - post.hoursAgo * HOUR_MS);
  return {
    urlHash: createHash("sha256").update(url).digest("hex"),
    url,
    sectionId: post.sectionId,
    ...(post.tabId !== undefined && { tabId: post.tabId }),
    sourceId: post.sourceId,
    originalTitle: post.originalTitle,
    titleUk: post.titleUk,
    summaryUk: post.summaryUk,
    tags: post.tags,
    importance: post.importance,
    publishedAt,
    // Collected shortly after publication; recent enough to stay clear of the TTL.
    fetchedAt: new Date(Math.min(now, publishedAt.getTime() + HOUR_MS)),
    originalLength: post.summaryUk.length * 4 + post.slug.length * 37,
    demo: true,
  };
}

async function main(): Promise<void> {
  demoPosts.forEach(assertMatchesConfig);

  const db = await getDb();
  await ensureIndexes(db);
  const articles = db.collection<Omit<ArticleDoc, "_id">>(COLLECTIONS.articles);

  const removed = await articles.deleteMany({ demo: true });
  const now = Date.now();
  const inserted = await articles.insertMany(demoPosts.map((post) => toDocument(post, now)));

  console.log(
    `Demo seed: removed ${removed.deletedCount} old demo records, inserted ${inserted.insertedCount}.`,
  );
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error);
    process.exitCode = 1;
  })
  .finally(closeDb);
