"use client";

import { useEffect, useState } from "react";
import { postActivityQueries } from "@/lib/posts/activity";
import { createClient } from "@/lib/supabase/client";

type Stats = { likes: number; prayers: number; comments: number };

export function PostCardStats({ postId, initial }: { postId: string; initial?: Partial<Stats> }) {
  // A different post must never inherit another post's last known counts.
  return <PostCardStatsValue key={postId} postId={postId} initial={initial} />;
}

function PostCardStatsValue({ postId, initial }: { postId: string; initial?: Partial<Stats> }) {
  const [stats, setStats] = useState<Stats>({ likes: initial?.likes ?? 0, prayers: initial?.prayers ?? 0, comments: initial?.comments ?? 0 });

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let latestRequest = 0;
    async function load() {
      const request = ++latestRequest;
      const results = await Promise.allSettled(postActivityQueries(supabase, postId));
      if (!active || request !== latestRequest) return;
      setStats((current) => {
        const next = { ...current };
        const keys = ["likes", "prayers", "comments"] as const;
        results.forEach((result, index) => {
          if (result.status !== "fulfilled" || result.value.error) return;
          const count = result.value.count;
          // Zero is a valid successful count; missing/error results are not.
          if (typeof count === "number" && Number.isFinite(count) && count >= 0) next[keys[index]] = count;
        });
        return keys.some((key) => next[key] !== current[key]) ? next : current;
      });
    }

    void load();
    // React can mount an effect twice during development. Give each effect its
    // own channel so a still-closing channel is never reused after subscribe().
    const channelSuffix = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const channel = supabase
      .channel(`post-card-stats-${postId}-${channelSuffix}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "reactions", filter: `post_id=eq.${postId}` }, () => { void load(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "comments", filter: `post_id=eq.${postId}` }, () => { void load(); })
      .subscribe();
    const interval = window.setInterval(() => { void load(); }, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [postId]);

  return <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]" aria-label="Post activity"><span title="Likes">♥ {stats.likes}</span><span title="Prayers">🙏 {stats.prayers}</span><span title="Comments">◉ {stats.comments}</span></div>;
}
