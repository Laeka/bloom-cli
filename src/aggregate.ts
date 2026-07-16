import notifier from "node-notifier";
import {
  getNextFeedToFetch,
  markFeedFetched,
  updateFeedCache,
} from "./lib/queries/feed";
import { createPost } from "./lib/queries/post";
import { fetchFeed } from "./rss";
import { parseFeedDate } from "./utils/parse";

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) {
    console.log("No feeds to fetch.");
    return;
  }
  console.log(`Fetching feed: ${feed.name} (${feed.url})...`);
  const fetchedFeed = await fetchFeed(feed.url, feed.etag, feed.lastModified);
  if (fetchedFeed.isUnmodified) {
    console.log(`[304 Cache] No changes for ${feed.name}. Skipping parsing.`);
    await markFeedFetched(feed.id);
    return;
  }
  await updateFeedCache(
    feed.id,
    fetchedFeed.newEtag,
    fetchedFeed.newLastModified,
  );
  await markFeedFetched(feed.id);
  let postsSaved = 0;
  for (const item of fetchedFeed.channel.item) {
    try {
      const newPost = await createPost({
        title: item.title,
        url: item.link,
        description: item.description,
        publishedAt: parseFeedDate(item.pubDate),
        feedId: feed.id,
      });
      if (newPost) {
        postsSaved++;
        notifier.notify({
          title: `Bloom: ${feed.name}`,
          message: newPost.title,
          timeout: 5000,
        });
      } else {
        console.log(`Stop scraping. Reached existing post: "${item.title}"`);
        break;
      }
    } catch (error) {
      console.error(`Error saving post "${item.title}":`, error);
      continue;
    }
  }
  console.log(`Successfully imported ${postsSaved} posts from ${feed.name}.`);
}
