import { createHash } from "node:crypto";
import { sectionsConfig } from "@config/sections";
import { HOME_SECTION_ID } from "@/lib/config";
import { COLLECTIONS, getDb } from "@/lib/db";
import type { ArticleDoc } from "@/lib/repo/articles";
import { failRun, finishRun, updateRunProgress, ZERO_STATS } from "@/lib/repo/refresh-runs";
import { mockHomePosts, mockSectionPosts, type MockPostTemplate } from "./mock-posts";
import type { RefreshStats } from "./types";

// MOCK_N8N=true: Next.js imitates the n8n workflow itself, for local testing without n8n.

const MOCK_DURATION_MS = 10_000;
const MIN_POSTS = 3;
const MAX_POSTS = 5;
const MINUTE_MS = 60 * 1000;

export function isMockN8nEnabled(): boolean {
  return process.env.MOCK_N8N === "true";
}

interface Placement {
  sectionId: string;
  tabId?: string;
}

// sourceId → where its articles live, from config/sections.ts.
function placementOf(sourceId: string): Placement | null {
  if (sourceId === sectionsConfig.home.topNews.source.id) {
    return { sectionId: HOME_SECTION_ID };
  }
  for (const section of sectionsConfig.sections) {
    const source = section.sources.find((s) => s.id === sourceId);
    if (source) {
      return { sectionId: section.id, ...(source.tabId !== undefined && { tabId: source.tabId }) };
    }
  }
  return null;
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 3–5 posts; the first one goes to the home page, so the top news visibly changes.
export function pickMockPosts(random: () => number = Math.random): MockPostTemplate[] {
  const known = (posts: MockPostTemplate[]) => posts.filter((p) => placementOf(p.sourceId));
  const count = MIN_POSTS + Math.floor(random() * (MAX_POSTS - MIN_POSTS + 1));
  const [home] = shuffled(known(mockHomePosts), random);
  const rest = shuffled(known(mockSectionPosts), random);
  return [...(home ? [home] : []), ...rest].slice(0, count);
}

function toArticle(
  post: MockPostTemplate,
  runId: string,
  index: number,
  now: Date,
): Omit<ArticleDoc, "_id"> {
  const placement = placementOf(post.sourceId)!;
  const url = `https://example.com/mock/${runId}/${post.slug}`;
  return {
    urlHash: createHash("sha256").update(url).digest("hex"),
    url,
    ...placement,
    sourceId: post.sourceId,
    originalTitle: post.originalTitle,
    titleUk: post.titleUk,
    summaryUk: post.summaryUk,
    tags: post.tags,
    importance: post.importance,
    // A few minutes ago, in pick order: the home post ends up the newest.
    publishedAt: new Date(now.getTime() - (index + 1) * MINUTE_MS),
    fetchedAt: now,
    originalLength: post.summaryUk.length * 4,
    demo: true,
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Spreads the work over about MOCK_DURATION_MS: a "collecting" step, then one post per step.
// Stops quietly if the run is no longer "running" (e.g. closed by the 15-minute timeout).
export async function runMockRefresh(runId: string): Promise<void> {
  try {
    const posts = pickMockPosts();
    const total = posts.length;
    const stepMs = Math.round(MOCK_DURATION_MS / (total + 1));
    const stats: RefreshStats = { ...ZERO_STATS, found: total };

    await sleep(stepMs);
    if (!(await updateRunProgress(runId, { done: 0, total }, stats))) return;

    const articles = (await getDb()).collection<Omit<ArticleDoc, "_id">>(COLLECTIONS.articles);
    for (const [index, post] of posts.entries()) {
      await sleep(stepMs);
      const article = toArticle(post, runId, index, new Date());
      await articles.updateOne(
        { urlHash: article.urlHash },
        { $setOnInsert: article },
        { upsert: true },
      );
      stats.new += 1;
      stats.summarized += 1;
      if (!(await updateRunProgress(runId, { done: index + 1, total }, stats))) return;
    }

    await finishRun(runId, stats, new Date());
  } catch (error) {
    console.error(`Mock refresh ${runId} failed`, error);
    await failRun(runId, "Демо-оновлення завершилося з помилкою.", new Date()).catch(() => {});
  }
}
