"use client";

import { useMemo, useState } from "react";
import { LivePostCard } from "@/components/posts/LivePostCard";
import { PostActivity } from "@/components/posts/PostCardStats";
import { Spinner } from "@/components/ui/Spinner";

type MemberPost = { id: string; title: string; description: string; category: string; type: "talent" | "testimony"; youtube_video_id: string | null; image_path: string | null; created_at: string };

export function MemberPosts({ memberId, initialPosts, initialHasMore, initialError }: { memberId: string; initialPosts: MemberPost[]; initialHasMore: boolean; initialError: boolean }) {
  const [posts, setPosts] = useState(initialPosts);
  const postIds = useMemo(() => posts.map(post => post.id), [posts]);
  const [offset, setOffset] = useState(initialPosts.length);
  const [hasMore, setHasMore] = useState(initialHasMore || initialError);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  async function loadMore() {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`/api/public/members/${memberId}/posts?offset=${offset}`, {
        cache: "no-store", signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error("Posts unavailable");
      const result = await response.json();
      if (!Array.isArray(result.items) || result.nextOffset !== offset + result.items.length) {
        throw new Error("Invalid posts response");
      }
      setPosts((current) => [...new Map([...current, ...result.items].map((post) => [post.id, post])).values()]);
      setOffset(result.nextOffset);
      setHasMore(Boolean(result.hasMore));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2 className="mt-1 mb-5 text-2xl font-bold">
        {posts.length === 0 && (error || loading) ? "Approved posts" :
          `${posts.length}${hasMore ? "+" : ""} approved ${posts.length === 1 && !hasMore ? "post" : "posts"}`}
      </h2>
      {posts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <PostActivity postIds={postIds} loadOnMount>
            {posts.map((post) => <LivePostCard key={post.id} post={post} type={post.type} />)}
          </PostActivity>
        </div>
      ) : !error && !loading && (
        <div className="rounded-xl border border-dashed border-white/15 p-10 text-center text-[var(--text-secondary)]">
          This member has not published a post yet.
        </div>
      )}
      {error && <p role="status" className="mt-4 text-sm text-[var(--text-secondary)]">
        {posts.length ? "We couldn’t load more posts." : "This member’s posts are temporarily unavailable."}
      </p>}
      {hasMore && (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={loadMore} disabled={loading} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-hover)] hover:bg-[var(--accent-glow)] disabled:opacity-60">
            {loading && <Spinner label="Loading posts" />}{loading ? "Loading…" : error ? "Try again" : "Load more posts"}
          </button>
        </div>
      )}
    </>
  );
}
