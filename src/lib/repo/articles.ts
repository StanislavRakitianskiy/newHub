import { ObjectId, type Filter } from "mongodb";
import { z } from "zod";
import { sectionsConfig } from "@config/sections";
import { HOME_SECTION_ID } from "@/lib/config";
import { COLLECTIONS, getDb } from "@/lib/db";
import {
  isRunStuck,
  type RefreshProgress,
  type RefreshRunStatus,
  type RefreshStats,
} from "@/lib/refresh/types";

export { STUCK_RUN_AFTER_MS, type RefreshRunStatus } from "@/lib/refresh/types";

// ---- Types (see docs/ARCHITECTURE.md) ----

export interface ArticleDoc {
  _id: ObjectId;
  urlHash: string;
  url: string;
  sectionId: string;
  tabId?: string;
  sourceId: string;
  originalTitle: string;
  titleUk: string;
  summaryUk: string;
  tags: string[];
  importance: number;
  publishedAt: Date;
  fetchedAt: Date;
  originalLength: number;
  // Set only on demo records: scripts/seed-demo.ts and the MOCK_N8N refresh (removed by seed:clear).
  demo?: boolean;
}

export type Article = Omit<ArticleDoc, "_id"> & { id: string };

export interface RefreshRunDoc {
  _id: ObjectId;
  status: RefreshRunStatus;
  startedAt: Date;
  finishedAt?: Date;
  progress?: RefreshProgress;
  stats?: RefreshStats;
  error?: string;
}

export type RefreshRun = Omit<RefreshRunDoc, "_id"> & {
  id: string;
  // A run still "running" after STUCK_RUN_AFTER_MS is considered hung.
  isStuck: boolean;
};

export const MAX_ARTICLES_LIMIT = 50;

// ---- Mapping ----

function toArticle({ _id, ...rest }: ArticleDoc): Article {
  return { id: _id.toHexString(), ...rest };
}

function toRefreshRun({ _id, ...rest }: RefreshRunDoc, now = new Date()): RefreshRun {
  return {
    id: _id.toHexString(),
    ...rest,
    isStuck: rest.status === "running" && isRunStuck(rest.startedAt, now),
  };
}

// ---- Cursor: opaque base64url of the last item's (publishedAt, _id) ----

export class InvalidCursorError extends Error {
  constructor() {
    super("Invalid cursor");
    this.name = "InvalidCursorError";
  }
}

const cursorSchema = z.object({
  p: z.iso.datetime(),
  i: z.string().regex(/^[0-9a-f]{24}$/),
});

function encodeCursor(article: Pick<ArticleDoc, "_id" | "publishedAt">): string {
  const payload = { p: article.publishedAt.toISOString(), i: article._id.toHexString() };
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodeCursor(cursor: string): { publishedAt: Date; id: ObjectId } {
  try {
    const parsed = cursorSchema.parse(
      JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")),
    );
    return { publishedAt: new Date(parsed.p), id: new ObjectId(parsed.i) };
  } catch {
    throw new InvalidCursorError();
  }
}

// ---- Queries ----

async function articlesCollection() {
  return (await getDb()).collection<ArticleDoc>(COLLECTIONS.articles);
}

// Top news of the home page: the newest `home.topNews.count` articles of the "home" section.
export async function getTopNews(): Promise<Article[]> {
  const articles = await articlesCollection();
  const docs = await articles
    .find({ sectionId: HOME_SECTION_ID })
    .sort({ publishedAt: -1, _id: -1 })
    .limit(sectionsConfig.home.topNews.count)
    .toArray();
  return docs.map(toArticle);
}

export interface GetArticlesParams {
  sectionId: string;
  tabId?: string;
  limit: number;
  // nextCursor from the previous page; omit for the first page.
  cursor?: string;
}

export interface ArticlesPage {
  items: Article[];
  nextCursor: string | null;
}

// Newest first. Throws InvalidCursorError for a malformed cursor.
export async function getArticles({
  sectionId,
  tabId,
  limit,
  cursor,
}: GetArticlesParams): Promise<ArticlesPage> {
  const pageSize = Math.min(Math.max(Math.trunc(limit), 1), MAX_ARTICLES_LIMIT);

  const filter: Filter<ArticleDoc> = { sectionId };
  if (tabId !== undefined) {
    filter.tabId = tabId;
  }
  if (cursor !== undefined) {
    const after = decodeCursor(cursor);
    filter.$or = [
      { publishedAt: { $lt: after.publishedAt } },
      { publishedAt: after.publishedAt, _id: { $lt: after.id } },
    ];
  }

  const articles = await articlesCollection();
  // One extra item tells whether there is a next page.
  const docs = await articles
    .find(filter)
    .sort({ publishedAt: -1, _id: -1 })
    .limit(pageSize + 1)
    .toArray();

  const pageDocs = docs.slice(0, pageSize);
  const last = pageDocs.at(-1);
  return {
    items: pageDocs.map(toArticle),
    nextCursor: docs.length > pageSize && last ? encodeCursor(last) : null,
  };
}

export async function getLastRun(): Promise<RefreshRun | null> {
  const runs = (await getDb()).collection<RefreshRunDoc>(COLLECTIONS.refreshRuns);
  const doc = await runs.findOne({}, { sort: { startedAt: -1 } });
  return doc ? toRefreshRun(doc) : null;
}
