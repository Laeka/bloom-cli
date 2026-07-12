import { XMLParser } from "fast-xml-parser";

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};
type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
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

export async function fetchFeed(feedUrl: string): Promise<RSSFeed> {
  const response = await fetch(feedUrl, {
    method: "GET",
    headers: {
      "User-Agent": "bloom",
    },
  });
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
    channel: {
      title,
      link,
      description,
      item: items,
    },
  };
}
