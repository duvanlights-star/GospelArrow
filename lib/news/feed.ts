import "server-only";
import { XMLParser } from "fast-xml-parser";
import type { NewsItem } from "@/types/news";
import { createClient } from "@/lib/supabase/server";

type FeedResult = { items: NewsItem[]; configured: boolean; error?: string; warning?: string };
type ParsedNewsItem = NewsItem & { publishedTimestamp: number | null };
type DatabaseSource = { id: string; name: string; feed_url: string };
type DatabaseStory = { id: string; title: string; summary: string; source: string; url: string; category: string; image_url: string | null; featured: boolean; published_at: string };
type XmlValue = string | number | boolean | Record<string, unknown> | XmlValue[] | null | undefined;

const xmlParser = new XMLParser({
  attributeNamePrefix: "@_",
  cdataPropName: "#cdata",
  ignoreAttributes: false,
  parseTagValue: false,
  trimValues: true,
});

function decodeEntities(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function clean(value: string) {
  return decodeEntities(value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\b(from)(?=[A-Z])/g, "$1 ")
    .replace(/\s+([,.;!?])/g, "$1")
    .trim();
}

function asArray(value: XmlValue) {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function objectValue(value: XmlValue): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function textValue(value: XmlValue): string {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  const object = objectValue(value);
  if (!object) return "";
  const text = object["#text"] ?? object["#cdata"];
  return textValue(text as XmlValue);
}

function field(item: Record<string, unknown>, names: string[]) {
  for (const name of names) {
    const value = textValue(item[name] as XmlValue);
    if (value) return clean(value);
  }
  return "";
}

function linkField(item: Record<string, unknown>) {
  const links = asArray(item.link as XmlValue).map((value) => objectValue(value) ?? value);
  const alternate = links.find((link) => {
    const object = objectValue(link as XmlValue);
    return object?.["@_rel"] === "alternate" || (!object?.["@_rel"] && Boolean(textValue(link as XmlValue)));
  });
  const selected = objectValue(alternate as XmlValue);
  return selected?.["@_href"] ? String(selected["@_href"]) : textValue(alternate as XmlValue);
}

function imageField(item: Record<string, unknown>, rawSummary: string) {
  const candidates: string[] = [];
  for (const value of [item.enclosure, item["media:content"], item["media:thumbnail"]] as XmlValue[]) {
    for (const entry of asArray(value)) {
      const object = objectValue(entry);
      const url = object?.["@_url"] ?? object?.url;
      if (typeof url === "string") candidates.push(url);
    }
  }
  const htmlImage = rawSummary.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
  if (htmlImage) candidates.push(htmlImage);
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:") return url.toString();
    } catch {
      // Ignore malformed feed image URLs.
    }
  }
  return null;
}

function parseDate(value: string) {
  if (!value) return null;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : { iso: new Date(timestamp).toISOString(), timestamp };
}

function safeHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local")) return null;
    if (/^\[?[0-9a-f:.]+\]?$/i.test(hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

function formatDate(iso: string | null) {
  return iso ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso)) : "Recently published";
}

function feedEntries(parsed: Record<string, unknown>) {
  const rss = objectValue(parsed.rss as XmlValue);
  const channel = objectValue(rss?.channel as XmlValue);
  const atom = objectValue(parsed.feed as XmlValue);
  const rdf = objectValue(parsed["rdf:RDF"] as XmlValue);
  return [
    ...asArray(channel?.item as XmlValue),
    ...asArray(atom?.entry as XmlValue),
    ...asArray(rdf?.item as XmlValue),
  ].map((entry) => objectValue(entry)).filter((entry): entry is Record<string, unknown> => Boolean(entry));
}

function parseFeed(xml: string, feedUrl: string, source: string, offset: number): ParsedNewsItem[] {
  const parsed = xmlParser.parse(xml) as Record<string, unknown>;
  return feedEntries(parsed).slice(0, 10).map((entry, index) => {
    const title = field(entry, ["title"]) || "Untitled Christian news story";
    const rawUrl = linkField(entry);
    const url = rawUrl ? new URL(rawUrl, feedUrl).toString() : "";
    const rawSummary = textValue(entry.description as XmlValue) || textValue(entry.summary as XmlValue) || textValue(entry["content:encoded"] as XmlValue) || textValue(entry.content as XmlValue);
    const summary = clean(rawSummary) || "Read the original story from the publisher.";
    const date = parseDate(field(entry, ["pubDate", "published", "updated", "dc:date", "date"]));
    const identity = `${source}-${url || title}`;
    return {
      id: `feed-${offset + index}-${Buffer.from(identity).toString("base64url").slice(0, 24)}`,
      title: title.slice(0, 180),
      summary: summary.slice(0, 420),
      source,
      publishedAt: formatDate(date?.iso ?? null),
      publishedAtIso: date?.iso ?? null,
      publishedTimestamp: date?.timestamp ?? null,
      url,
      category: "Christian News Feed",
      imageUrl: imageField(entry, rawSummary),
      featured: false,
    } satisfies ParsedNewsItem;
  }).filter((item) => /^https?:\/\//i.test(item.url));
}

function publicItem(item: ParsedNewsItem): NewsItem {
  return {
    id: item.id,
    title: item.title,
    summary: item.summary,
    source: item.source,
    publishedAt: item.publishedAt,
    publishedAtIso: item.publishedAtIso,
    url: item.url,
    category: item.category,
    imageUrl: item.imageUrl,
    featured: item.featured,
  };
}

export async function loadNews(): Promise<FeedResult> {
  const supabase = await createClient();
  const [sourceResult, storyResult] = await Promise.all([
    supabase.from("news_sources").select("id,name,feed_url").eq("enabled", true).order("name").limit(10).retry(false),
    supabase.from("news_stories").select("id,title,summary,source,url,category,image_url,featured,published_at").eq("status", "published").order("featured", { ascending: false }).order("published_at", { ascending: false }).limit(40).retry(false),
  ]);

  const databaseSourcesAvailable = !sourceResult.error;
  const databaseSources = ((sourceResult.data as DatabaseSource[] | null) ?? []).map((item) => ({ url: item.feed_url, source: item.name }));
  const environmentSources = (process.env.GOSPEL_NEWS_FEED_URLS ?? "").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 5).map((url) => ({ url, source: "" }));
  const sources = databaseSourcesAvailable ? databaseSources : environmentSources;
  const manualItems: ParsedNewsItem[] = ((storyResult.data as DatabaseStory[] | null) ?? []).map((item) => {
    const date = parseDate(item.published_at);
    return {
      id: `manual-${item.id}`,
      title: item.title,
      summary: item.summary,
      source: item.source,
      publishedAt: formatDate(date?.iso ?? null),
      publishedAtIso: date?.iso ?? null,
      publishedTimestamp: date?.timestamp ?? null,
      url: item.url,
      category: item.category,
      imageUrl: item.image_url,
      featured: item.featured,
    };
  });
  const configured = sources.length > 0 || manualItems.length > 0;
  if (!configured && (sourceResult.error || storyResult.error)) {
    return { items: [], configured: true, error: "We couldn’t load the news feed. Please try again in a moment." };
  }
  if (!configured) return { items: [], configured };

  const results = await Promise.allSettled(sources.map(async ({ url, source }) => {
    const parsed = safeHttpsUrl(url);
    if (!parsed) throw new Error("News feed URLs must use a public HTTPS address.");
    const response = await fetch(parsed, { next: { revalidate: 900 }, signal: AbortSignal.timeout(5000), headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml", "user-agent": "GospelArrow News Reader/1.0" } });
    if (!response.ok) throw new Error(`Feed returned ${response.status}.`);
    const declaredSize = Number(response.headers.get("content-length") ?? 0);
    if (declaredSize > 2_000_000) throw new Error("Feed is too large.");
    const content = await response.arrayBuffer();
    if (content.byteLength > 2_000_000) throw new Error("Feed is too large.");
    return { xml: new TextDecoder().decode(content), source: source || parsed.hostname.replace(/^www\./, ""), url };
  }));

  const parsedResults = results.map((result, index) => {
    if (result.status === "rejected") return { items: [] as ParsedNewsItem[], failed: true };
    try {
      return { items: parseFeed(result.value.xml, result.value.url, result.value.source, index * 10), failed: false };
    } catch {
      return { items: [] as ParsedNewsItem[], failed: true };
    }
  });
  const items = [...parsedResults.flatMap((result) => result.items), ...manualItems];
  const uniqueItems = [...new Map(items.map((item) => [item.url.toLowerCase(), item])).values()]
    .sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)) || (right.publishedTimestamp ?? 0) - (left.publishedTimestamp ?? 0))
    .slice(0, 40);
  const failedFeeds = parsedResults.filter((result) => result.failed).length;

  return {
    items: uniqueItems.map(publicItem),
    configured,
    error: uniqueItems.length === 0 ? "The configured sources did not return any readable stories." : undefined,
    warning: failedFeeds > 0 && uniqueItems.length > 0 ? `${failedFeeds} news source${failedFeeds === 1 ? "" : "s"} could not be loaded. Showing the sources that are available.` : undefined,
  };
}
