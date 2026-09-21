import type { NewsItem } from "@/types/news";

// Temporary editorial fixtures. Replace with an approved RSS/API adapter later.
export const newsItems: NewsItem[] = [
  { id: "sample-1", title: "Christian News Feed Coming Soon", summary: "GospelArrow will feature attributed headlines and short summaries from approved Christian news sources.", source: "GospelArrow", publishedAt: "Planning stage", publishedAtIso: null, url: "#", category: "Christian News Feed" },
  { id: "sample-2", title: "Share stories that strengthen faith", summary: "The news area will link readers to original publishers rather than republishing full articles.", source: "GospelArrow", publishedAt: "Planning stage", publishedAtIso: null, url: "#", category: "Faith" },
];
