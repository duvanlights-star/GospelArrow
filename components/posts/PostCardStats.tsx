"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { postActivityQueries } from "@/lib/posts/activity";
import { createClient } from "@/lib/supabase/client";

const fields = ["likes", "prayers", "comments"] as const;
type Stats = Partial<Record<(typeof fields)[number], number>>;
type Counts = Map<string, Stats>;
type Client = ReturnType<typeof createClient>;

const ActivityContext = createContext<Counts>(new Map());

async function fetchCounts(client: Client, ids: string[]): Promise<Counts> {
  const { data, error } = await client.rpc("get_public_post_counts", { post_ids: ids });
  const counts: Counts = new Map();

  // Older installations can still serve the same exact counts before the
  // public counts function is installed. Never fan out on a network failure.
  if (error?.code === "42883" || error?.code === "PGRST202") {
    await Promise.all(ids.map(async id => {
      const results = await Promise.allSettled(postActivityQueries(client, id));
      const stats: Stats = {};
      results.forEach((result, index) => {
        if (result.status !== "fulfilled" || result.value.error) return;
        const count = result.value.count;
        if (count !== null && Number.isSafeInteger(count) && count >= 0) stats[fields[index]] = count;
      });
      counts.set(id, stats);
    }));
  } else if (!error && Array.isArray(data)) {
    for (const row of data) {
      if (!ids.includes(row?.post_id)) continue;
      const stats: Stats = {};
      for (const field of fields) {
        const value = row[field];
        if (typeof value !== "number" && !(typeof value === "string" && /^\d+$/.test(value))) continue;
        const count = Number(value);
        if (Number.isSafeInteger(count) && count >= 0) stats[field] = count;
      }
      counts.set(row.post_id, stats);
    }
  }
  return counts;
}

type ActivityProps = { postIds: string[]; loadOnMount?: boolean; children: ReactNode };

// The feed owns its own subscription and last successful counts. No viewer or
// permission-sensitive results are cached across pages.
export function PostActivity({ postIds, loadOnMount, children }: ActivityProps) {
  const [counts, setCounts] = useState<Counts>(() => new Map());

  useEffect(() => {
    if (!postIds.length) return;
    const client = createClient();
    const groups: string[][] = [];
    // Bound the size of each Realtime IN filter even after many pages.
    for (let i = 0; i < postIds.length; i += 50) groups.push(postIds.slice(i, i + 50));
    let active = true;
    let loading = false;
    let pending = false;
    let timer: number | undefined;

    function schedule() {
      if (!active || document.hidden || !navigator.onLine || timer !== undefined) return;
      if (loading) {
        pending = true;
        return;
      }
      timer = window.setTimeout(refresh, 120);
    }

    async function refresh() {
      timer = undefined;
      if (!active || document.hidden || !navigator.onLine) return;
      loading = true;
      const results = await Promise.allSettled(groups.map(ids => fetchCounts(client, ids)));
      if (!active) return;
      setCounts(current => {
        const next = new Map(current);
        let changed = false;
        for (const result of results) {
          if (result.status !== "fulfilled") continue;
          for (const [id, stats] of result.value) {
            const previous = current.get(id);
            if (fields.some(field => stats[field] !== undefined && stats[field] !== previous?.[field])) {
              next.set(id, { ...previous, ...stats });
              changed = true;
            }
          }
        }
        return changed ? next : current;
      });
      loading = false;
      if (pending) {
        pending = false;
        schedule();
      }
    }

    const suffix = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    const channel = client.channel(`post-activity-${suffix}`);
    for (const ids of groups) {
      const filter = `post_id=in.(${ids.join(",")})`;
      for (const table of ["reactions", "comments"]) {
        channel.on("postgres_changes", { event: "*", schema: "public", table, filter }, schedule);
      }
    }
    channel.subscribe();
    // Public feeds arrive with server counts. Member cards lack those counts.
    if (loadOnMount) schedule();
    const interval = window.setInterval(schedule, 30_000);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("online", schedule);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("online", schedule);
      void client.removeChannel(channel);
    };
  }, [postIds, loadOnMount]);

  return <ActivityContext.Provider value={counts}>{children}</ActivityContext.Provider>;
}

export function PostCardStats({ postId, initial }: { postId: string; initial?: Stats }) {
  const stats = useContext(ActivityContext).get(postId);
  return (
    <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]" aria-label="Post activity">
      <span title="Likes">♥ {stats?.likes ?? initial?.likes ?? 0}</span>
      <span title="Prayers">🙏 {stats?.prayers ?? initial?.prayers ?? 0}</span>
      <span title="Comments">◉ {stats?.comments ?? initial?.comments ?? 0}</span>
    </div>
  );
}
