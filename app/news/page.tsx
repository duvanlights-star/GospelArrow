import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { NewsBriefing } from "@/components/news/NewsBriefing";
import { loadNews } from "@/lib/news/feed";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Christian News", description: "Read a calm, curated daily briefing of attributed Christian news from original publishers." };

export default async function NewsPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase.from("site_settings").select("news_feed_enabled").eq("id", 1).maybeSingle();
  const newsEnabled = settings?.news_feed_enabled ?? true;
  const { items, configured, error, warning } = newsEnabled ? await loadNews() : { items: [], configured: true, error: undefined, warning: undefined };
  return <AppShell pageHeader={{ eyebrow: "Stay informed", title: "Christian News", description: "A calm daily briefing of faith-based headlines, with every story attributed and linked back to its original publisher." }}>{!newsEnabled ? <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6"><h2 className="text-xl font-bold">Christian News is currently paused</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">An administrator has temporarily disabled the news feed. The rest of GospelArrow remains available.</p></section> : !configured ? <section className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-6"><h2 className="text-xl font-bold text-amber-100">News feed is not configured yet</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-amber-100/80">Add one or more HTTPS RSS or Atom feed URLs to <code className="rounded bg-black/20 px-1.5 py-0.5">GOSPEL_NEWS_FEED_URLS</code> in <code className="rounded bg-black/20 px-1.5 py-0.5">.env.local</code>. GospelArrow will show short attributed summaries and link readers to the original publishers.</p></section> : error ? <section className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-6"><h2 className="text-xl font-bold text-amber-100">News is temporarily unavailable</h2><p className="mt-2 text-sm text-amber-100/80">{error}</p></section> : <><>{warning && <p role="status" className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200">{warning}</p>}</><NewsBriefing items={items} /></>}</AppShell>;
}
