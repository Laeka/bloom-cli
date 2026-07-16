import { XMLParser } from "fast-xml-parser";

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};
type RSSFeed =
  | {
      isUnmodified: true;
    }
  | {
      isUnmodified: false;
      channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
      };
      newEtag: string | null;
      newLastModified: string | null;
    };

function extractLink(linkData: any): string {
  if (typeof linkData === "string") return linkData;
  if (Array.isArray(linkData)) {
    const alt = linkData.find((l) => l["@_rel"] === "alternate" || !l["@_rel"]);
    return alt ? alt["@_href"] : "";
  }
  if (linkData && linkData["@_href"]) return linkData["@_href"];
  return "";
}

export async function fetchFeed(
  feedUrl: string,
  etag: string | null,
  lastModified: string | null,
): Promise<RSSFeed> {
  const headers: HeadersInit = {
    "User-Agent": "bloom",
  };
  if (etag) headers["If-None-Match"] = etag;
  if (lastModified) headers["If-Modified-Since"] = lastModified;

  const response = await fetch(feedUrl, { headers });
  if (response.status === 304) {
    return { isUnmodified: true };
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const newEtag = response.headers.get("etag");
  const newLastModified = response.headers.get("last-modified");
  const respText = await response.text();
  const parse = new XMLParser({
    processEntities: false,
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const pobj = parse.parse(respText);
  let title = "";
  let link = "";
  let description = "";
  let rawItems: any[] = [];

  if (pobj?.rss?.channel) {
    const channel = pobj.rss.channel;
    title = String(channel.title || "");
    link = String(channel.link || "");
    description = String(channel.description || "");
    rawItems = channel.item
      ? Array.isArray(channel.item)
        ? channel.item
        : [channel.item]
      : [];
  } else if (pobj?.feed) {
    const feed = pobj.feed;
    title = String(feed.title || "");
    link = extractLink(feed.link);
    description = String(feed.subtitle || feed.title || "");
    rawItems = feed.entry
      ? Array.isArray(feed.entry)
        ? feed.entry
        : [feed.entry]
      : [];
  } else {
    throw new Error("The feed format is invalid or not supported.");
  }

  const items: RSSItem[] = [];
  for (const value of rawItems) {
    const itemTitle = String(value.title || "");
    const itemLink = extractLink(value.link);
    const itemDesc = String(
      value.content?.["#text"] ||
        value.content ||
        value.description ||
        value.summary ||
        "",
    );
    const itemDate = String(
      value.updated || value.published || value.pubDate || "",
    );
    if (!itemTitle || !itemLink || !itemDate) {
      continue;
    }
    items.push({
      title: itemTitle,
      link: itemLink,
      description: itemDesc,
      pubDate: itemDate,
    });
  }

  return {
    isUnmodified: false,
    channel: {
      title,
      link,
      description,
      item: items,
    },
    newEtag,
    newLastModified,
  };
}
