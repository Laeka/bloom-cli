import { asc, eq } from "drizzle-orm";
import { db } from "../db/db";
import { feeds } from "../db/schema";
import { Feed } from "../db/schema-types";

export async function createFeed(name: string, url: string): Promise<Feed> {
  const [result] = await db
    .insert(feeds)
    .values({ name: name, url: url })
    .returning();
  return result;
}

export async function getFeeds(): Promise<Feed[]> {
  return await db.select().from(feeds);
}

export async function getFeedByUrl(url: string): Promise<Feed | undefined> {
  const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
  return result;
}

export async function getFeedByName(name: string): Promise<Feed | undefined> {
  const [result] = await db.select().from(feeds).where(eq(feeds.name, name));
  return result;
}

export async function deleteFeed(feedId: string): Promise<void> {
  await db.delete(feeds).where(eq(feeds.id, feedId));
}

export async function markFeedFetched(feedId: string): Promise<void> {
  await db
    .update(feeds)
    .set({ lastFetchedAt: new Date() })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch(): Promise<Feed | undefined> {
  const [result] = await db
    .select()
    .from(feeds)
    .orderBy(asc(feeds.lastFetchedAt))
    .limit(1);
  return result;
}

export async function updateFeedCache(
  feedId: string,
  newEtag: string | null,
  newLastModified: string | null,
): Promise<void> {
  await db
    .update(feeds)
    .set({ etag: newEtag, lastModified: newLastModified })
    .where(eq(feeds.id, feedId));
}
