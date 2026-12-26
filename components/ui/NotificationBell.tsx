"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Route } from "next";
import { createClient } from "@/lib/supabase/client";
import { draftDialogOpen } from "@/lib/use-dialog-focus";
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

export function NotificationBell({ userId }: { userId: string }) {
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [notice, setNotice] = useState("");
  const [supabase] = useState(createClient);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
    function dismissOutside(event: PointerEvent | FocusEvent) {
      if (draftDialogOpen()) return;
      if (event.target instanceof Node && !wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
    };
  }, [open]);

  function closePanel() {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }

  const addLinks = useCallback(async (items: RawNotification[]) => {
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
  }, [supabase]);

  const load = useCallback(async (offset = 0) => {
    const { data, error } = await supabase.from("notifications").select("id,message,type,read_at,created_at,post_id,comment_id").eq("recipient_id", userId).order("created_at", { ascending: false }).range(offset, offset + notificationPageSize);
    if (error) {
      setNotice("Notifications couldn’t be loaded. Please try again.");
      return;
    }
    const rows = (data as RawNotification[] | null) ?? [];
    const page = await addLinks(rows.slice(0, notificationPageSize));
    setNotice("");
    setNotifications((current) => offset > 0 ? [...current, ...page.filter((item) => !current.some((existing) => existing.id === item.id))] : page);
    setHasMore(rows.length > notificationPageSize);
  }, [supabase, userId, addLinks]);

  useEffect(() => {
    let active = true;
    let fallbackTimer: number | null = null;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    function startFallback() {
      if (!active || fallbackTimer !== null) return;
      fallbackTimer = window.setInterval(() => void load(), 60000);
    }

    async function subscribeToNotifications() {
      await load();
      if (!active) return;

      function mergeRealtimeNotification(next: Notification) {
        if (!next?.id) return;
        setNotifications((current) => [next, ...current.filter((item) => item.id !== next.id)]
          .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
          .slice(0, Math.max(notificationPageSize, current.length)));
      }

      channel = supabase
        .channel(`notifications:${userId}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${userId}` }, (payload) => { void addLinks([payload.new as RawNotification]).then(([item]) => { if (item) mergeRealtimeNotification(item); }); })
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "notifications", filter: `recipient_id=eq.${userId}` }, (payload) => { void addLinks([payload.new as RawNotification]).then(([item]) => { if (item) mergeRealtimeNotification(item); }); })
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
  }, [addLinks, load, supabase, userId]);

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
    await load(notifications.length);
    setLoadingMore(false);
  }

  async function markRead() {
    if (notifications.every((item) => item.read_at)) return;
    const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("recipient_id", userId).is("read_at", null);
    if (error) { setNotice("Couldn’t mark notifications as read. Please try again."); return; }
    setNotice("");
    setNotifications((current) => current.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })));
  }

  async function openNotification(item: Notification) {
    if (!item.read_at) {
      const readAt = new Date().toISOString();
      const { error } = await supabase.from("notifications").update({ read_at: readAt }).eq("recipient_id", userId).eq("id", item.id);
      if (!error) setNotifications((current) => current.map((value) => value.id === item.id ? { ...value, read_at: readAt } : value));
    }
    if (item.href) {
      setOpen(false);
      router.push(item.href as Route);
    }
  }

  const unread = notifications.filter((item) => !item.read_at).length;
  return (
    <div
      ref={wrapperRef}
      className="lg:relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          closePanel();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          if (open) panelRef.current?.focus();
          else void toggle();
        }}
        className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.08] bg-black/10 text-[var(--text-secondary)] transition hover:bg-white/[0.04] hover:text-white"
      >
        <BellIcon />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-400 px-1 text-[9px] font-bold text-black">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        // On narrow layouts the sticky header anchors the panel, leaving room on both sides.
        <section
          ref={panelRef}
          id={panelId}
          tabIndex={-1}
          aria-labelledby={`${panelId}-heading`}
          className="absolute inset-x-3 top-full z-50 mt-2 ml-auto max-h-[calc(100dvh-11rem-env(safe-area-inset-bottom))] max-w-[22rem] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-[var(--bg-secondary)] shadow-2xl md:max-h-[calc(100dvh-7rem)] lg:right-0 lg:left-auto lg:w-[22rem]"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-white/10 py-1 pr-1 pl-4">
            <h2 id={`${panelId}-heading`} className="text-sm font-bold">Notifications</h2>
            <div className="ml-auto flex items-center gap-1">
              <button type="button" onClick={markRead} disabled={!unread || loading} className="min-h-11 px-1 text-xs font-semibold text-[var(--accent-hover)] enabled:hover:underline disabled:text-[var(--text-muted)]">Mark all read</button>
              <button type="button" aria-label="Close notifications" onClick={closePanel} className="h-11 w-11 rounded-lg text-2xl text-[var(--text-secondary)] hover:bg-white/5 hover:text-white">×</button>
            </div>
          </div>
          {loading ? (
            <p role="status" className="p-4 text-sm text-[var(--text-secondary)]">Loading notifications…</p>
          ) : (
            <>
              {notice && <p role="status" className="px-4 py-3 text-sm text-[var(--accent-hover)]">{notice}</p>}
              {!notice && notifications.length === 0 && <p role="status" className="p-4 text-sm text-[var(--text-secondary)]">No notifications yet.</p>}
              {notifications.map((item) => {
                const className = `block w-full border-b border-white/5 px-4 py-3 text-left text-sm [overflow-wrap:anywhere] ${item.read_at ? "text-[var(--text-secondary)]" : "bg-[var(--accent-glow)] text-white"}`;
                const content = (
                  <>
                    {!item.read_at && <span className="sr-only">Unread. </span>}
                    <span>{item.message}</span>
                    <time dateTime={item.created_at} className="mt-1 block text-xs text-[var(--text-secondary)]">{relativeTime(item.created_at)}</time>
                  </>
                );
                return item.href ? (
                  <button key={item.id} type="button" data-leaves-page onClick={() => void openNotification(item)} className={`${className} hover:bg-white/10 focus-visible:-outline-offset-2`}>{content}</button>
                ) : <div key={item.id} className={className}>{content}</div>;
              })}
              {hasMore && (
                <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="flex min-h-11 w-full items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-[var(--accent-hover)] hover:bg-white/5 focus-visible:-outline-offset-2 disabled:opacity-60">
                  {loadingMore && <Spinner label="Loading older notifications" />}{loadingMore ? "Loading…" : "Load older notifications"}
                </button>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
