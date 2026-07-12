import notifier from "node-notifier";
import { getNextFeedToFetch, markFeedFetched } from "./lib/queries/feed";
import { createPost } from "./lib/queries/post";
import { fetchFeed } from "./rss";

export function parseDuration(durationString: string) {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationString.match(regex);
  if (!match) return null;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60000;
    case "h":
      return value * 3600000;
    default:
      return null;
  }
}

export function parseFeedDate(dateStr: string | null | undefined): Date {
  if (!dateStr) {
    return new Date();
  }

  const parsed = Date.parse(dateStr);

  if (isNaN(parsed)) {
    console.warn(
      `Could not parse the date: "${dateStr}". Using the curring date`,
    );
    return new Date();
  }

  return new Date(parsed);
}

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) {
    console.log("No feeds to fetch.");
    return;
  }
  console.log(`Fetching feed: ${feed.name} (${feed.url})...`);
  const fetchedFeed = await fetchFeed(feed.url);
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
        console.log(`Skipped (already exists): "${item.title}"`);
      }
    } catch (error) {
      console.error(`Error saving post "${item.title}":`, error);
    }
  }
  console.log(`Successfully imported ${postsSaved} posts from ${feed.name}.`);
}
