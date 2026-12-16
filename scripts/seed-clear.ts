// Removes only demo records (demo: true) created by scripts/seed-demo.ts.
// Usage: npm run seed:clear  (inside Docker: npm run tools -- npm run seed:clear)
import { closeDb, COLLECTIONS, getDb } from "@/lib/db";

async function main(): Promise<void> {
  const db = await getDb();
  const result = await db.collection(COLLECTIONS.articles).deleteMany({ demo: true });
  console.log(`Demo clear: removed ${result.deletedCount} demo records.`);
}

main()
  .catch((error) => {
    console.error("Demo clear failed:", error);
    process.exitCode = 1;
  })
  .finally(closeDb);
