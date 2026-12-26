"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ReadingProvider, useReading } from "@/components/learn/ReadingProvider";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { savedPosts } from "@/lib/posts/bookmarks";
import { createClient } from "@/lib/supabase/client";

const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const note = "text-sm leading-6 text-[var(--text-secondary)]";

function SavePost({ id }: { id: string }) {
  const { ready, state, scope, busy, toggleSaved } = useReading();
  const saved = state.saved.includes(id);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 px-1">
      <button type="button" disabled={!ready || busy} aria-pressed={saved} onClick={() => toggleSaved(id)}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-70">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill={saved ? "currentColor" : "none"} className="size-4">
          <path d="M4.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 15.5 4v13.5L10 14l-5.5 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        {saved ? "Saved · Remove" : "Save post"}
      </button>
      <Link prefetch={false} href="/learn?section=library#saved-posts" className={link}>My library →</Link>
      <div className="w-full text-xs leading-5 text-[var(--text-secondary)]" role="status">
        <ReadingStatus errorsOnly />
        {ready && (scope === "guest" ? "Guest saves are visible to others using this browser while signed out." :
          scope === "session" ? "Storage unavailable. This save lasts only on this page." : "Saved posts stay off your public profile.")}
      </div>
    </div>
  );
}

export function BookmarkPost({ postId }: { postId: string }) {
  return <ReadingProvider><SavePost id={"post:" + postId} /></ReadingProvider>;
}

function PostList({ ids }: { ids: string }) {
  const [results, setResults] = useState<Awaited<ReturnType<typeof savedPosts>> | null | "failed">(null);
  const [attempt, setAttempt] = useState(0);
  const { busy, toggleSaved } = useReading();
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    savedPosts(createClient(), ids.split(","), signal).then(rows => {
      if (!signal.aborted) setResults(rows);
    }).catch(() => { if (!signal.aborted) setResults("failed"); });
    return () => controller.abort();
  }, [ids, attempt]);

  if (!results) return <p className={note} role="status">Loading saved posts…</p>;
  if (results === "failed") return <p role="status" className={note}>
    We couldn’t load your saved posts. Your bookmarks are unchanged.{" "}
    <button type="button" className={link} onClick={() => { setResults(null); setAttempt(attempt + 1); }}>Try again</button>
  </p>;
  return <ul className="divide-y divide-white/10">
    {results.map(({ id, post }, index) => (
      <li key={id} className="flex items-center justify-between gap-3 py-2">
        {post ? (
          <Link prefetch={false} className="min-w-0 flex-1 py-1 font-semibold [overflow-wrap:anywhere] hover:text-[var(--accent-hover)]"
            href={post.type === "talent" ? `/talents/${post.id}` : `/testimonies/${post.id}`}>
            <span className="block text-xs leading-5 text-[var(--teal)]">{post.type === "talent" ? "Talent" : "Testimony"}</span>
            {post.title}
          </Link>
        ) : <span className={note}>This post is no longer available.</span>}
        <button type="button" className={link} disabled={busy} onClick={() => toggleSaved("post:" + id)}>
          Remove<span className="sr-only"> bookmark for {post?.title ?? "unavailable post " + (index + 1)}</span>
        </button>
      </li>
    ))}
  </ul>;
}

export function SavedPosts() {
  const { state } = useReading();
  useEffect(() => {
    // The fragment target appears only after the private library has loaded.
    if (window.location.hash === "#saved-posts") document.getElementById("saved-posts")?.scrollIntoView();
  }, []);
  const ids = state.saved.filter(id => id.startsWith("post:")).map(id => id.slice(5)).join(",");
  return (
    <section id="saved-posts" className="scroll-mt-24">
      <h2 className="ga-display text-2xl text-[var(--cream)]">Saved community posts</h2>
      {ids ? <PostList key={ids} ids={ids} /> : <p className={note + " mt-2"}>Choose Save post on a testimony or talent to come back to it here.</p>}
      <Link className={link} href="/community/encourage" prefetch={false}>Encourage someone →</Link>
    </section>
  );
}
