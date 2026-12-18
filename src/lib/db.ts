import { MongoClient, MongoServerError, type Db } from "mongodb";
import { siteConfig } from "@config/site";
import { RUN_TIMEOUT_ERROR } from "@/lib/refresh/types";

export const COLLECTIONS = {
  articles: "articles",
  refreshRuns: "refresh_runs",
} as const;

const ARTICLES_TTL_INDEX = "fetchedAt_ttl";
// At most one refresh run may be "running": the lock in src/lib/refresh/lock.ts relies on it.
const SINGLE_RUNNING_RUN_INDEX = "single_running_run";
const DUPLICATE_KEY_ERROR = 11000;

// Reuse one client per server process (and across dev hot reloads).
const globalForMongo = globalThis as unknown as {
  mongoClientPromise?: Promise<MongoClient>;
};

export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  if (!globalForMongo.mongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    globalForMongo.mongoClientPromise = client.connect().catch((error) => {
      // Allow a retry on the next call instead of caching a failed connection.
      globalForMongo.mongoClientPromise = undefined;
      throw error;
    });
  }
  return globalForMongo.mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  // Database name comes from the connection string path (e.g. /newshub).
  return client.db();
}

// For one-off scripts: lets the Node process exit once the work is done.
export async function closeDb(): Promise<void> {
  const clientPromise = globalForMongo.mongoClientPromise;
  globalForMongo.mongoClientPromise = undefined;
  if (clientPromise) {
    await (await clientPromise).close();
  }
}

export function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof MongoServerError && error.code === DUPLICATE_KEY_ERROR;
}

// Indexes of refresh_runs. Safe to run repeatedly.
export async function ensureRefreshRunIndexes(db?: Db): Promise<void> {
  const database = db ?? (await getDb());
  const runs = database.collection(COLLECTIONS.refreshRuns);
  await runs.createIndex({ startedAt: -1 }, { name: "startedAt_desc" });

  const createSingleRunningIndex = () =>
    runs.createIndex(
      { status: 1 },
      {
        name: SINGLE_RUNNING_RUN_INDEX,
        unique: true,
        partialFilterExpression: { status: "running" },
      },
    );

  try {
    await createSingleRunningIndex();
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }
    // Several runs are already "running" (data from before the index): keep the newest one.
    const [newest] = await runs.find({ status: "running" }).sort({ startedAt: -1 }).limit(1).toArray();
    await runs.updateMany(
      { status: "running", _id: { $ne: newest._id } },
      { $set: { status: "failed", error: RUN_TIMEOUT_ERROR, finishedAt: new Date() } },
    );
    await createSingleRunningIndex();
  }
}

// Creates the indexes described in docs/ARCHITECTURE.md. Safe to run repeatedly.
export async function ensureIndexes(db?: Db): Promise<void> {
  const database = db ?? (await getDb());
  await ensureRefreshRunIndexes(database);
  const articles = database.collection(COLLECTIONS.articles);
  const ttlSeconds = siteConfig.retentionDays * 24 * 60 * 60;

  await articles.createIndexes([
    { key: { urlHash: 1 }, name: "urlHash_unique", unique: true },
    {
      key: { sectionId: 1, tabId: 1, publishedAt: -1 },
      name: "sectionId_tabId_publishedAt",
    },
  ]);

  try {
    await articles.createIndex(
      { fetchedAt: 1 },
      { name: ARTICLES_TTL_INDEX, expireAfterSeconds: ttlSeconds },
    );
  } catch (error) {
    // The TTL index exists with another retention period: update it in place.
    if (error instanceof MongoServerError && error.codeName === "IndexOptionsConflict") {
      await database.command({
        collMod: COLLECTIONS.articles,
        index: { name: ARTICLES_TTL_INDEX, expireAfterSeconds: ttlSeconds },
      });
    } else {
      throw error;
    }
  }
}
