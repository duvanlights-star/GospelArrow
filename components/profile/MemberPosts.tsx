"use client";

import { useState } from "react";
import { LivePostCard } from "@/components/posts/LivePostCard";
import { Spinner } from "@/components/ui/Spinner";

type MemberPost = { id: string; title: string; description: string; category: string; type: "talent" | "testimony"; youtube_video_id: string | null; image_path: string | null; created_at: string };

export function MemberPosts({ memberId, initialPosts, initialHasMore, initialOffset }: { memberId: string; initialPosts: MemberPost[]; initialHasMore: boolean; initialOffset: number }) {
  const [posts, setPosts] = useState(initialPosts);
  const [offset, setOffset] = useState(initialOffset);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadMore() {
    if (loading || !hasMore) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/public/members/${memberId}/posts?offset=${offset}`);
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "More posts could not be loaded.");
      setPosts((current) => [...current, ...(result.items as MemberPost[])]);
      setOffset(result.nextOffset ?? offset);
      setHasMore(Boolean(result.hasMore));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "More posts could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  return <>{posts.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{posts.map((post) => <LivePostCard key={post.id} post={post} type={post.type} />)}</div> : <div className="rounded-xl border border-dashed border-white/15 p-10 text-center text-[var(--text-secondary)]">This member has not published a post yet.</div>}{error && <p role="alert" className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}{hasMore && <div className="mt-6 flex justify-center"><button type="button" onClick={() => void loadMore()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-hover)] hover:bg-[var(--accent-glow)] disabled:opacity-60">{loading && <Spinner label="Loading more posts" />}{loading ? "Loading..." : "Load more posts"}</button></div>}</>;
}
