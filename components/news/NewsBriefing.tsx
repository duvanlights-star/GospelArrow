"use client";

import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "@/types/news";
import { NewsArtwork, NewsCard } from "@/components/news/NewsCard";

function isToday(item: NewsItem) {
  if (!item.publishedAtIso) return false;
  const date = new Date(item.publishedAtIso);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}

function isImportant(item: NewsItem) {
  return /breaking|urgent|crisis|attack|persecut|war|earthquake|major update|appeal|relief/i.test(`${item.title} ${item.summary}`);
}

function SectionHeading({ eyebrow, title, count }: { eyebrow: string; title: string; count: number }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b border-white/[0.07] pb-3">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">{eyebrow}</p>
        <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      </div>
      <span className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{count} {count === 1 ? "story" : "stories"}</span>
    </div>
  );
}

export function NewsBriefing({ items }: { items: NewsItem[] }) {
  const [selected, setSelected] = useState<NewsItem | null>(null);
  const [moreCount, setMoreCount] = useState(6);
  const groups = useMemo(() => {
    const featured = items.filter((item) => item.featured).slice(0, 1);
    const featuredIds = new Set(featured.map((item) => item.id));
    const today = items.filter((item) => !featuredIds.has(item.id) && isToday(item)).slice(0, 3 - featured.length);
    const lead = [...featured, ...today];
    if (lead.length === 0) lead.push(...items.slice(0, 3));
    const used = new Set(lead.map((item) => item.id));
    const important = items.filter((item) => !used.has(item.id) && isImportant(item)).slice(0, 4);
    important.forEach((item) => used.add(item.id));
    const more = items.filter((item) => !used.has(item.id));
    return { lead, important, more };
  }, [items]);
  const visibleMore = groups.more.slice(0, moreCount);
  const hasMore = visibleMore.length < groups.more.length;
  const sourceCount = new Set(items.map((item) => item.source)).size;

  useEffect(() => {
    if (!selected) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selected]);

  return (
    <div className="mx-auto max-w-6xl">
      <section aria-label="About this briefing" className="mb-8 flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-[linear-gradient(110deg,rgba(231,190,72,0.07),rgba(255,255,255,0.018)_45%,transparent)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-white">A concise, attributed news desk</p>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--text-muted)]">Short briefings for context, with direct links to the publishers responsible for the original reporting.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <span className="rounded-full border border-white/[0.08] px-2.5 py-1">{items.length} stories</span>
          <span className="rounded-full border border-white/[0.08] px-2.5 py-1">{sourceCount} {sourceCount === 1 ? "source" : "sources"}</span>
        </div>
      </section>

      {groups.lead.length > 0 && (
        <section>
          <SectionHeading eyebrow="Today’s briefing" title="The stories to know" count={groups.lead.length} />
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
            <NewsCard item={groups.lead[0]} onOpen={() => setSelected(groups.lead[0])} sectionLabel="Lead story" variant="lead" />
            {groups.lead.length > 1 && <div className="grid gap-3">{groups.lead.slice(1).map((item) => <NewsCard key={item.id} item={item} onOpen={() => setSelected(item)} variant="compact" />)}</div>}
          </div>
        </section>
      )}

      {groups.important.length > 0 && (
        <section className="mt-9">
          <SectionHeading eyebrow="Important updates" title="Developments worth following" count={groups.important.length} />
          <div className="grid gap-3 md:grid-cols-2">{groups.important.map((item) => <NewsCard key={item.id} item={item} onOpen={() => setSelected(item)} variant="compact" />)}</div>
        </section>
      )}

      {visibleMore.length > 0 && (
        <section className="mt-9">
          <SectionHeading eyebrow="More from the feed" title="Latest from our sources" count={groups.more.length} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleMore.map((item) => <NewsCard key={item.id} item={item} onOpen={() => setSelected(item)} sectionLabel={item.category} variant="grid" />)}</div>
        </section>
      )}

      {hasMore && <div className="mt-7 flex justify-center"><button type="button" onClick={() => setMoreCount((current) => current + 6)} className="rounded-lg border border-white/10 bg-white/[0.025] px-5 py-2.5 text-sm font-bold text-[var(--accent-hover)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--accent-glow)]">Show more stories</button></div>}

      {selected && <div role="dialog" aria-modal="true" aria-labelledby="news-reader-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}><article className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[var(--bg-secondary)] shadow-[0_30px_90px_rgba(0,0,0,0.5)]" onClick={(event) => event.stopPropagation()}><div className="relative h-40 overflow-hidden rounded-t-2xl sm:h-48"><NewsArtwork item={selected} /><div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" /><button type="button" aria-label="Close news reader" onClick={() => setSelected(null)} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/70 text-xl text-white transition hover:bg-black">×</button><span className="absolute bottom-4 left-5 rounded-full border border-white/10 bg-black/65 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-hover)]">Christian News Feed</span></div><div className="p-5 sm:p-7"><div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"><span className="font-semibold text-[var(--text-secondary)]">{selected.source}</span><span aria-hidden="true">·</span>{selected.publishedAtIso ? <time dateTime={selected.publishedAtIso}>{selected.publishedAt}</time> : <span>{selected.publishedAt}</span>}</div><h2 id="news-reader-title" className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">{selected.title}</h2><div className="mt-5 space-y-4"><p className="text-base leading-7 text-[var(--text-secondary)]">{selected.summary}</p><p className="border-l-2 border-[var(--accent)] pl-4 text-sm leading-6 text-[var(--text-muted)]">This is a short attributed briefing. Visit the original publisher for the complete report and full context.</p></div>{selected.url !== "#" && <a href={selected.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black transition hover:bg-[var(--accent-hover)]">Read the full story on {selected.source} ↗</a>}</div></article></div>}
    </div>
  );
}
