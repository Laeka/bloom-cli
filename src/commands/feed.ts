import {
  createFeed,
  deleteFeed,
  getFeedByName,
  getFeeds,
} from "src/lib/queries/feed";
import { Feed } from "src/lib/db/schema-types";
import { scrapeFeeds } from "src/aggregate";
import { parseDuration } from "src/utils/parse";
import { assertExists } from "src/utils/assert";

function printFeed(feed: Feed) {
  console.log(`Feed name:  ${feed.name}`);
  console.log(`Feed URL:   ${feed.url}`);
}

function handleError(err: unknown) {
  console.error(`Error: ${err instanceof Error ? err.message : err}`);
}

export async function handlerFetchFeed(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`The ${cmdName} command expects the time`);
  }
  const timeBetweenRequests = parseDuration(args[0]);
  assertExists(timeBetweenRequests, "Invalid time");
  console.log(`Colecting feeds every ${args[0]}`);
  scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed bloom...");
      clearInterval(interval);
      resolve();
    });
  });
}

export async function handlerAddFeed(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length !== 2) {
    throw new Error(`The ${cmdName} command expects exactly two arguments`);
  }
  const feedName = args[0].toLowerCase();
  const feedUrl = args[1];
  try {
    const feed = await createFeed(feedName, feedUrl);
    printFeed(feed);
  } catch (error: any) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new Error(`The feed with URL'${args[1]}' already exists.`);
    }
    throw error;
  }
}

export async function handlerGetFeeds(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length !== 0) {
    throw new Error(`The ${cmdName} command expects exactly zero arguments`);
  }
  const feeds = await getFeeds();
  assertExists(feeds, "Not feeds founds, try adding one first");

  for (const feed of feeds) {
    console.log(`* ${feed.name} - ${feed.url} - ${feed.name}`);
  }
}

export async function handlerDeleteFeed(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`The ${cmdName} command expects exactly the feed name`);
  }
  const feed = await getFeedByName(args[0]);
  assertExists(feed, "feed invalid");
  await deleteFeed(feed.id);
  console.log("Feed deleted");
}
