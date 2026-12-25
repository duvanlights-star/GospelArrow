"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CommunityPostCard } from "@/components/posts/CommunityPostCard";
import { PostActivity } from "@/components/posts/PostCardStats";
import { categoryLabel, talentCategories, testimonyCategories } from "@/lib/data/categories";
import { Spinner } from "@/components/ui/Spinner";

export type ExplorerPost = { id: string; title: string; description: string; category: string; youtube_video_id: string | null; image_path?: string | null; created_at: string; author_name: string; likes: number; prayers?: number; comments: number };
export type ExplorerProps = { communityPosts?: ExplorerPost[]; hasMore?: boolean; nextOffset?: number; liveError?: boolean };
type PostResults = { items: ExplorerPost[]; hasMore: boolean; nextOffset: number };
type Page = PostResults & { key: string; error: "offline" | "unavailable" | null };

export function PostExplorer({ type, communityPosts = [], hasMore = false, nextOffset = 0, liveError }: ExplorerProps & { type: "talent" | "testimony" }) {
  const noun = type === "talent" ? "talents" : "testimonies";
  const categories = type === "talent" ? talentCategories : testimonyCategories;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const key = new URLSearchParams({ type, q: query.trim(), category: filter, sort }).toString();
  const [page, setPage] = useState<Page>({
    items: communityPosts, hasMore, nextOffset, key, error: liveError ? "unavailable" : null,
  });
  const [requestedOffset, setRequestedOffset] = useState<number | null>(null);

  // The first page is already server-rendered. Only a new search starts at
  // zero automatically. Retrying pagination uses the last successful offset.
  const searching = page.key !== key;
  const offset = searching ? 0 : requestedOffset;
  const pending = offset !== null;
  const items = searching ? [] : page.items;
  const postIds = useMemo(() => page.items.map(post => post.id), [page.items]);
  const error = searching ? null : page.error;

  useEffect(() => {
    if (offset === null) return;
    const controller = new AbortController();
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(`/api/public/posts?${key}&offset=${offset}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Posts unavailable");
        const result: PostResults = await response.json();
        if (!Array.isArray(result.items)) throw new Error("Invalid post response");
        if (cancelled) return;

        setPage((previous) => ({
          ...result, key, error: null,
          items: offset === 0 ? result.items : [
            ...new Map([...previous.items, ...result.items].map((post) => [post.id, post])).values(),
          ],
        }));
      } catch {
        if (cancelled) return;
        setPage((previous) => ({
          ...(offset === 0 ? { items: [], hasMore: false, nextOffset: 0 } : previous),
          key, error: navigator.onLine ? "unavailable" : "offline",
        }));
      } finally {
        window.clearTimeout(timeout);
        if (!cancelled) setRequestedOffset(null);
      }
    }, searching ? 250 : 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [key, offset, searching]);

  useEffect(() => {
    if (!error || pending) return;
    function retryWhenVisible() {
      if (document.visibilityState === "visible" && navigator.onLine) setRequestedOffset(page.nextOffset);
    }
    window.addEventListener("online", retryWhenVisible);
    document.addEventListener("visibilitychange", retryWhenVisible);
    return () => {
      window.removeEventListener("online", retryWhenVisible);
      document.removeEventListener("visibilitychange", retryWhenVisible);
    };
  }, [error, pending, page.nextOffset]);

  function clearFilters() {
    setQuery("");
    setFilter("");
    setSort("recent");
  }

  return (
    <>
      <div className="ga-surface mb-6 rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Search {noun}</span>
            <input value={query} maxLength={160} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${noun} or ${type === "talent" ? "creators" : "authors"}...`} className="ga-control w-full px-4 py-3 text-sm text-white placeholder:text-[var(--text-muted)]" />
          </label>
          <label>
            <span className="sr-only">Sort {noun}</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="ga-control w-full px-4 py-3 text-sm text-[var(--text-secondary)] sm:w-auto">
              <option value="recent">Most recent</option>
              <option value="popular">Most encouraged</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Filter ${noun}`}>
          {[{ value: "", label: type === "talent" ? "All gifts" : "All stories" }, ...categories].map(({ value, label }) => (
            <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${filter === value ? "border-[var(--accent)] bg-[var(--accent)] text-[#201b0c] shadow-[0_8px_22px_var(--accent-glow)]" : "border-white/10 bg-white/[0.035] text-[var(--text-secondary)] hover:border-white/25 hover:bg-white/[0.065] hover:text-white"}`}>
              {value ? categoryLabel(value) : label}
            </button>
          ))}
        </div>
      </div>

      {items.length > 0 ? (
        <div aria-busy={pending} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <PostActivity postIds={postIds}>
            {items.map((post) => <CommunityPostCard key={post.id} post={post} type={type} heading="h2" />)}
          </PostActivity>
        </div>
      ) : !pending && !error && (
        <div className="ga-empty">
          <p className="text-[var(--text-secondary)]">{query.trim() || filter ? `No ${noun} match these filters.` : `No ${noun} have been shared yet.`}</p>
          {query.trim() || filter ? (
            <button type="button" onClick={clearFilters} className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm">Clear filters</button>
          ) : (
            <Link href={`/submit?type=${type}`} className="mt-4 inline-flex rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-black">Share the first {type === "talent" ? "gift" : "testimony"}</Link>
          )}
        </div>
      )}

      {error ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg-secondary)] p-5 text-sm">
          <div role="status">
            <p className="font-semibold">{items.length ? `We couldn’t load more ${noun}.` : `Community ${noun} are temporarily unavailable.`}</p>
            <p className="mt-1 text-[var(--text-secondary)]">
              {pending ? `Retrying ${noun}…` : error === "offline" ? "You’re offline. We’ll try again when you reconnect." : "Please try again in a moment."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={pending} onClick={() => setRequestedOffset(page.nextOffset)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--accent)] px-4 font-bold text-[var(--accent-hover)] transition hover:bg-[var(--accent-glow)] disabled:cursor-wait disabled:opacity-60">
              {pending && <Spinner label={`Retrying ${noun}`} />} Try again
            </button>
            {(query.trim() || filter || sort !== "recent") && (
              <button type="button" onClick={clearFilters} className="min-h-11 text-[var(--text-secondary)] underline underline-offset-4 hover:text-white">Clear filters</button>
            )}
          </div>
        </div>
      ) : pending || page.hasMore ? (
        <div className="mt-6 flex justify-center">
          {pending && items.length === 0 ? (
            <p role="status" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Spinner label={`Loading ${noun}`} /> Loading {noun}…</p>
          ) : (
            <button type="button" onClick={() => setRequestedOffset(page.nextOffset)} disabled={pending} className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-hover)] transition hover:bg-[var(--accent-glow)] disabled:cursor-wait disabled:opacity-60">
              {pending && <Spinner label={`Loading more ${noun}`} />} {pending ? "Loading…" : `Load more ${noun}`}
            </button>
          )}
        </div>
      ) : null}
    </>
  );
}
