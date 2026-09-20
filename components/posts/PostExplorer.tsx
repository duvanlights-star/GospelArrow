"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CommunityPostCard } from "@/components/posts/CommunityPostCard";
import { categoryLabel, talentCategories, testimonyCategories } from "@/lib/data/categories";
import { Spinner } from "@/components/ui/Spinner";

export type ExplorerPost = { id: string; title: string; description: string; category: string; youtube_video_id: string | null; image_path?: string | null; created_at: string; author_name: string; likes: number; prayers?: number; comments: number };
export type ExplorerProps = { communityPosts?: ExplorerPost[]; hasMore?: boolean; nextOffset?: number; liveError?: string };
type Page = { items: ExplorerPost[]; hasMore: boolean; nextOffset: number; key: string; error: string };

export function PostExplorer({ type, communityPosts = [], hasMore = false, nextOffset = 0, liveError }: ExplorerProps & { type: "talent" | "testimony" }) {
  const noun = type === "talent" ? "talents" : "testimonies";
  const categories = type === "talent" ? talentCategories : testimonyCategories;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [retry, setRetry] = useState(0);
  const key = new URLSearchParams({ type, q: query.trim(), category: filter, sort }).toString();
  const [page, setPage] = useState<Page>({ items: communityPosts, hasMore, nextOffset, key, error: liveError ?? "" });
  const [busy, setBusy] = useState(false);
  const requestId = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const pending = busy || page.key !== key;

  useEffect(() => {
    const requests = requestId;
    const activeController = controller;
    const id = ++requestId.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/public/posts?${key}&offset=0`, { signal: abort.signal, cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Posts could not be loaded.");
        if (requestId.current === id) setPage({ ...result, key, error: "" });
      } catch (error) {
        if (requestId.current === id && !abort.signal.aborted) {
          setPage((previous) => ({ items: previous.key === key ? previous.items : [], hasMore: false, nextOffset: 0, key,
            error: error instanceof Error ? error.message : "Posts could not be loaded." }));
        }
      } finally {
        if (requestId.current === id) setBusy(false);
      }
    }, 250);
    return () => { window.clearTimeout(timer); activeController.current?.abort(); ++requests.current; };
  }, [key, retry]);

  async function loadMore() {
    if (pending || !page.hasMore) return;
    const id = ++requestId.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    try {
      const response = await fetch(`/api/public/posts?${key}&offset=${page.nextOffset}`, { signal: abort.signal, cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "More posts could not be loaded.");
      if (requestId.current === id) setPage((previous) => ({ ...result, key, error: "",
        items: [...new Map([...previous.items, ...result.items as ExplorerPost[]].map((post) => [post.id, post])).values()] }));
    } catch (error) {
      if (requestId.current === id && !abort.signal.aborted) setPage((previous) => ({ ...previous,
        error: error instanceof Error ? error.message : "More posts could not be loaded." }));
    } finally {
      if (requestId.current === id) setBusy(false);
    }
  }

  const items = page.key === key ? page.items : [];
  const error = page.key === key ? page.error : "";
  return <>
    <div className="ga-surface mb-6 rounded-2xl p-3 sm:p-4"><div className="flex flex-col gap-3 sm:flex-row"><label className="flex-1"><span className="sr-only">Search {noun}</span><input value={query} maxLength={160} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${noun} or ${type === "talent" ? "creators" : "authors"}...`} className="ga-control w-full px-4 py-3 text-sm text-white placeholder:text-[var(--text-muted)]" /></label><label><span className="sr-only">Sort {noun}</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="ga-control w-full px-4 py-3 text-sm text-[var(--text-secondary)] sm:w-auto"><option value="recent">Most recent</option><option value="popular">Most encouraged</option></select></label></div>
    <div className="mt-3 flex flex-wrap gap-2" aria-label={`Filter ${noun}`}>{[{ value: "", label: type === "talent" ? "All gifts" : "All stories" }, ...categories].map(({ value, label }) => <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${filter === value ? "border-[var(--accent)] bg-[var(--accent)] text-[#201b0c] shadow-[0_8px_22px_var(--accent-glow)]" : "border-white/10 bg-white/[0.035] text-[var(--text-secondary)] hover:border-white/25 hover:bg-white/[0.065] hover:text-white"}`}>{value ? categoryLabel(value) : label}</button>)}</div></div>
    {pending && <p role="status" className="mb-4 flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Spinner label={`Loading ${noun}`} /> Loading {noun}...</p>}
    {error && <div role="alert" className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200">{error}<button type="button" disabled={pending} onClick={() => setRetry((value) => value + 1)} className="ml-3 underline disabled:opacity-50">Try again</button></div>}
    {items.length > 0 ? <div aria-busy={pending} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((post) => <CommunityPostCard key={post.id} post={post} type={type} />)}</div> : !pending && !error ? <div className="ga-empty"><p className="text-[var(--text-secondary)]">{query.trim() || filter ? `No ${noun} match these filters.` : `No ${noun} have been shared yet.`}</p>{query.trim() || filter ? <button type="button" onClick={() => { setQuery(""); setFilter(""); }} className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm">Clear filters</button> : <Link href={`/submit?type=${type}`} className="mt-4 inline-flex rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-black">Share the first {type === "talent" ? "gift" : "testimony"}</Link>}</div> : null}
    {page.key === key && page.hasMore && <div className="mt-8 flex justify-center"><button type="button" onClick={() => void loadMore()} disabled={pending} className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-hover)] transition hover:bg-[var(--accent-glow)] disabled:cursor-wait disabled:opacity-60">{pending && <Spinner label={`Loading more ${noun}`} />} {pending ? "Loading..." : `Load more ${noun}`}</button></div>}
  </>;
}
