"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BellIcon } from "@/components/ui/Icons";
import { Spinner } from "@/components/ui/Spinner";

type RawNotification = { id: string; message: string; type: string; read_at: string | null; created_at: string; post_id: string | null; comment_id: string | null };
type Notification = RawNotification & { href: string | null };
const notificationPageSize = 20;

function relativeTime(value: string) {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  async function addLinks(items: RawNotification[]) {
    const commentIds = [...new Set(items.map((item) => item.comment_id).filter((id): id is string => Boolean(id)))];
    const directPostIds = items.map((item) => item.post_id).filter((id): id is string => Boolean(id));
    const commentRows = commentIds.length > 0 ? await supabase.from("comments").select("id,post_id").in("id", commentIds) : { data: [] };
    const commentPostIds = ((commentRows.data as { id: string; post_id: string }[] | null) ?? []).map((item) => item.post_id);
    const postIds = [...new Set([...directPostIds, ...commentPostIds])];
    const postRows = postIds.length > 0 ? await supabase.from("posts").select("id,type").in("id", postIds) : { data: [] };
    const commentPostById = new Map(((commentRows.data as { id: string; post_id: string }[] | null) ?? []).map((item) => [item.id, item.post_id]));
    const postTypeById = new Map(((postRows.data as { id: string; type: "talent" | "testimony" }[] | null) ?? []).map((item) => [item.id, item.type]));
    return items.map((item) => {
      const postId = item.post_id ?? (item.comment_id ? commentPostById.get(item.comment_id) : undefined);
      if (item.type === "revision" && postId) return { ...item, href: `/my-submissions#submission-${postId}` };
      const type = postId ? postTypeById.get(postId) : undefined;
      return { ...item, href: postId && type ? `/${type === "talent" ? "talents" : "testimonies"}/${postId}` : null };
    });
  }

  async function load({ append = false }: { append?: boolean } = {}) {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) { setNotifications([]); return; }
    const offset = append ? notifications.length : 0;
    const { data } = await supabase.from("notifications").select("id,message,type,read_at,created_at,post_id,comment_id").order("created_at", { ascending: false }).range(offset, offset + notificationPageSize);
    const rows = (data as RawNotification[] | null) ?? [];
    const page = await addLinks(rows.slice(0, notificationPageSize));
    setNotifications((current) => append ? [...current, ...page.filter((item) => !current.some((existing) => existing.id === item.id))] : page);
    setHasMore(rows.length > notificationPageSize);
  }

  useEffect(() => {
    let active = true;
    let fallbackTimer: number | null = null;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    function startFallback() {
      if (fallbackTimer !== null) return;
      fallbackTimer = window.setInterval(() => void load(), 60000);
    }

    async function subscribeToNotifications() {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;
      if (!active || !user) {
        if (active) setNotifications([]);
        return;
      }

      await load();
      if (!active) return;

      function mergeRealtimeNotification(next: Notification) {
        if (!next?.id) return;
        setNotifications((current) => [next, ...current.filter((item) => item.id !== next.id)]
          .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
          .slice(0, Math.max(notificationPageSize, current.length)));
      }

      channel = supabase
        .channel(`notifications:${user.id}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${user.id}` }, (payload) => { void addLinks([payload.new as RawNotification]).then(([item]) => { if (item) mergeRealtimeNotification(item); }); })
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "notifications", filter: `recipient_id=eq.${user.id}` }, (payload) => { void addLinks([payload.new as RawNotification]).then(([item]) => { if (item) mergeRealtimeNotification(item); }); })
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            if (fallbackTimer !== null) {
              window.clearInterval(fallbackTimer);
              fallbackTimer = null;
            }
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
            startFallback();
          }
        });
    }

    void subscribeToNotifications();
    return () => {
      active = false;
      if (fallbackTimer !== null) window.clearInterval(fallbackTimer);
      if (channel) void supabase.removeChannel(channel);
    };
    // The client is stable for this component's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggle() {
    setOpen((value) => !value);
    if (!open) {
      setLoading(true);
      await load();
      setLoading(false);
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    await load({ append: true });
    setLoadingMore(false);
  }

  async function markRead() {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user || notifications.every((item) => item.read_at)) return;
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("recipient_id", user.id).is("read_at", null);
    setNotifications((current) => current.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })));
  }

  async function openNotification(item: Notification) {
    if (!item.read_at) {
      const readAt = new Date().toISOString();
      await supabase.from("notifications").update({ read_at: readAt }).eq("id", item.id);
      setNotifications((current) => current.map((value) => value.id === item.id ? { ...value, read_at: readAt } : value));
    }
    if (item.href) {
      setOpen(false);
      router.push(item.href as never);
    }
  }

  const unread = notifications.filter((item) => !item.read_at).length;
  return <div className="relative">
    <button type="button" aria-label={unread ? `${unread} unread notifications` : "Notifications"} aria-expanded={open} onClick={toggle} className="relative rounded-lg border border-white/[0.08] bg-black/10 p-2.5 text-[var(--text-secondary)] transition hover:bg-white/[0.04] hover:text-white"><BellIcon className="h-5 w-5" />{unread > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-400 px-1 text-[9px] font-bold text-black">{unread > 9 ? "9+" : unread}</span>}</button>
    {open && <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/10 bg-[var(--bg-secondary)] shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><p className="font-bold">Notifications</p><button type="button" onClick={markRead} className="text-xs text-[var(--accent-hover)] hover:underline">Mark all read</button></div>
      <div className="max-h-80 overflow-y-auto">{loading ? <p className="p-4 text-sm text-[var(--text-muted)]">Loading...</p> : notifications.length === 0 ? <p className="p-4 text-sm text-[var(--text-muted)]">No notifications yet.</p> : <>{notifications.map((item) => item.href ? <button key={item.id} type="button" onClick={() => void openNotification(item)} className={`block w-full border-b border-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/5 ${item.read_at ? "text-[var(--text-muted)]" : "bg-[var(--accent-glow)] text-[var(--text-secondary)]"}`}><p>{item.message}</p><time className="mt-1 block text-xs text-[var(--text-muted)]">{relativeTime(item.created_at)}</time></button> : <div key={item.id} className={`border-b border-white/5 px-4 py-3 text-sm ${item.read_at ? "text-[var(--text-muted)]" : "bg-[var(--accent-glow)] text-[var(--text-secondary)]"}`}><p>{item.message}</p><time className="mt-1 block text-xs text-[var(--text-muted)]">{relativeTime(item.created_at)}</time></div>)}{hasMore && <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="flex w-full items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-[var(--accent-hover)] hover:bg-white/5 disabled:opacity-60">{loadingMore && <Spinner label="Loading older notifications" />}{loadingMore ? "Loading..." : "Load older notifications"}</button>}</>}</div>
    </div>}
  </div>;
}
