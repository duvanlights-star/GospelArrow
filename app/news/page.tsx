import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NewsBriefing } from "@/components/news/NewsBriefing";
import { loadNews } from "@/lib/news/feed";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Christian News Feed", description: "Read a calm, curated daily feed of attributed Christian news from original publishers." };

export default function NewsPage() {
  return (
    <AppShell pageHeader={{ eyebrow: "Stay informed", title: "Christian News Feed", description: "Faith-based headlines with links to the original publishers." }}>
      <div className="mx-auto max-w-6xl">
        <h1 className="ga-display mb-5 text-3xl text-[var(--cream)] sm:text-4xl">Christian News Feed</h1>
        <Suspense fallback={<p role="status" className="py-4 text-sm text-[var(--text-secondary)]">Loading stories…</p>}>
          <NewsContent />
        </Suspense>
      </div>
    </AppShell>
  );
}

async function NewsContent() {
  const supabase = await createClient();
  const { data: settings } = await supabase.from("site_settings").select("news_feed_enabled").eq("id", 1).maybeSingle().retry(false);
  if (settings?.news_feed_enabled === false) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6">
        <h2 className="text-xl font-bold">News is currently paused</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">The rest of GospelArrow remains available.</p>
      </section>
    );
  }

  const { items, configured, error, warning } = await loadNews();
  if (!configured || error) {
    return (
      <section className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-6">
        <h2 className="text-xl font-bold text-amber-100">{error ? "News is temporarily unavailable" : "No stories yet"}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-amber-100/80">{error ?? "Stories will appear here with a short summary and a link to the original publisher."}</p>
      </section>
    );
  }

  return (
    <>
      {warning && <p role="status" className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200">{warning}</p>}
      <NewsBriefing items={items} />
    </>
  );
}
