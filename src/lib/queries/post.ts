import { desc, eq } from "drizzle-orm";
import { db } from "../db/db";
import { posts } from "../db/schema";
import { NewPost, Post } from "../db/schema-types";

export async function createPost(post: NewPost): Promise<Post | undefined> {
  const [result] = await db
    .insert(posts)
    .values({
      ...post,
      id: post.id || crypto.randomUUID(),
    })
    .onConflictDoNothing({ target: posts.url })
    .returning();

  return result;
}

export async function getPosts(
  limit: number,
  feedId?: string,
): Promise<Post[]> {
  return await db
    .select()
    .from(posts)
    .where(feedId ? eq(posts.feedId, feedId) : undefined)
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}
