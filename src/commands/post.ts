import { getFeedByName } from "src/lib/queries/feed";
import { getPosts } from "src/lib/queries/post";
import { assertExists } from "src/utils/assert";

export async function handlerBrowse(cmdName: string, ...args: string[]) {
  if (args.length > 2) {
    throw new Error(`Usage: ${cmdName} [limit] [feed_name]`);
  }

  let limit = 2;
  let feedName: string | undefined = undefined;

  if (args.length >= 1) {
    const parsedLimit = parseInt(args[0], 10);
    if (isNaN(parsedLimit)) {
      throw new Error("The limit must be a valid number.");
    }
    limit = parsedLimit;
  }

  if (args.length === 2) {
    feedName = args[1];
  }

  let feedId: string | undefined = undefined;

  if (feedName) {
    const feed = await getFeedByName(feedName);
    assertExists(feed, `No feed with that name was found '${feedName}'.`);
    feedId = feed.id;
  }

  const posts = await getPosts(limit, feedId);

  if (posts.length === 0) {
    console.log("No posts found. Try scraping some feeds first!");
    return;
  }

  console.log(`--- Showing the latest ${posts.length} posts ---`);
  for (const post of posts) {
    console.log(`\n* ${post.title}`);
    console.log(`  Published: ${post.publishedAt}`);
    console.log(`  Link: ${post.url}`);

    let cleanDesc = post.description || "";
    cleanDesc = cleanDesc
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&");
    cleanDesc = cleanDesc.replace(/<[^>]*>?/gm, "");

    if (cleanDesc) {
      console.log(`  Description: ${cleanDesc.substring(0, 100).trim()}...`);
    }
    console.log("-".repeat(40));
  }
}
