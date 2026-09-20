"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Stats = { likes: number; prayers: number; comments: number };

export function PostCardStats({ postId, initial }: { postId: string; initial?: Partial<Stats> }) {
  const [stats, setStats] = useState<Stats>({ likes: initial?.likes ?? 0, prayers: initial?.prayers ?? 0, comments: initial?.comments ?? 0 });

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const [reactionResult, commentResult] = await Promise.all([
        supabase.from("reactions").select("type").eq("post_id", postId).limit(2000),
        supabase.from("comments").select("id", { count: "exact", head: true }).eq("post_id", postId),
      ]);
      const reactions = reactionResult.data ?? [];
      setStats({
        likes: reactions.filter((item) => item.type === "like").length,
        prayers: reactions.filter((item) => item.type === "pray").length,
        comments: commentResult.count ?? 0,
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
      window.clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [postId]);

  return <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]" aria-label="Post activity"><span title="Likes">♥ {stats.likes}</span><span title="Prayers">🙏 {stats.prayers}</span><span title="Comments">◉ {stats.comments}</span></div>;
}
