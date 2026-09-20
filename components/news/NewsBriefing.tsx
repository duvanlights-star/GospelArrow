"use client";

import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "@/types/news";
import { NewsCard } from "@/components/news/NewsCard";
import { ResilientImage } from "@/components/ui/ResilientImage";

const fallbackNewsImage = "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1200&q=85";

function isToday(item: NewsItem) {
  if (!item.publishedAtIso) return false;
  const date = new Date(item.publishedAtIso);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}

function isImportant(item: NewsItem) {
  return /breaking|urgent|crisis|attack|persecut|war|earthquake|major update|appeal|relief/i.test(`${item.title} ${item.summary}`);
}

function NewsSection({ title, description, items, onOpen }: { title: string; description: string; items: NewsItem[]; onOpen: (item: NewsItem) => void }) {
  if (items.length === 0) return null;
  return <section className="mt-10 first:mt-0"><div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{title}</p><h2 className="mt-1 text-2xl font-bold">{description}</h2></div><div className="grid gap-5 lg:grid-cols-2">{items.map((item) => <NewsCard key={item.id} item={item} onOpen={() => onOpen(item)} sectionLabel={title} />)}</div></section>;
}

export function NewsBriefing({ items }: { items: NewsItem[] }) {
  const [selected, setSelected] = useState<NewsItem | null>(null);
  const [moreCount, setMoreCount] = useState(4);
  const groups = useMemo(() => {
    const today = items.filter(isToday).slice(0, 3);
    const lead = today.length > 0 ? today : items.slice(0, 3);
    const used = new Set(lead.map((item) => item.id));
    const important = items.filter((item) => !used.has(item.id) && isImportant(item)).slice(0, 3);
    important.forEach((item) => used.add(item.id));
    const more = items.filter((item) => !used.has(item.id));
    return { lead, important, more };
  }, [items]);
  const visibleMore = groups.more.slice(0, moreCount);
  const hasMore = visibleMore.length < groups.more.length;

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

  return <>
    <NewsSection title="Today’s briefing" description="A few stories to begin with" items={groups.lead} onOpen={setSelected} />
    <NewsSection title="Important updates" description="Stories worth keeping an eye on" items={groups.important} onOpen={setSelected} />
    {visibleMore.length > 0 && <NewsSection title="More from the feed" description="Additional stories from our sources" items={visibleMore} onOpen={setSelected} />}
    {hasMore && <div className="mt-8 flex justify-center"><button type="button" onClick={() => setMoreCount((current) => current + 4)} className="rounded-lg border border-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-hover)] transition hover:bg-[var(--accent-glow)]">Show more news</button></div>}
    {selected && <div role="dialog" aria-modal="true" aria-labelledby="news-reader-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setSelected(null)}><article className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[var(--bg-secondary)] shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="relative h-56 overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#292111] to-[var(--bg-tertiary)] md:h-72"><ResilientImage src={selected.imageUrl ?? fallbackNewsImage} fallbackSrc={fallbackNewsImage} alt="" className="h-full w-full object-cover opacity-80" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" /><button type="button" aria-label="Close news reader" onClick={() => setSelected(null)} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-2xl text-white hover:bg-black">×</button><span className="absolute bottom-4 left-5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent-hover)]">Christian News</span></div><div className="p-6 md:p-8"><div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"><span>Published by {selected.source}</span><span aria-hidden="true">·</span>{selected.publishedAtIso ? <time dateTime={selected.publishedAtIso}>{selected.publishedAt}</time> : <span>{selected.publishedAt}</span>}</div><h2 id="news-reader-title" className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">{selected.title}</h2><div className="mt-7 space-y-5"><p className="text-lg leading-8 text-[var(--text-secondary)]">{selected.summary}</p><p className="border-l-2 border-[var(--accent)] pl-4 text-sm leading-7 text-[var(--text-muted)]">GospelArrow provides this short attributed briefing. Read the original publisher’s article for the complete report and context.</p></div>{selected.url !== "#" && <a href={selected.url} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black hover:bg-[var(--accent-hover)]">Continue to {selected.source} ↗</a>}</div></article></div>}
  </>;
}
