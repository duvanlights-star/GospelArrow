"use client";

import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  author_id: string;
  body: string;
  status: "active" | "hidden";
  created_at: string;
};

type Report = {
  id: string;
  message_id: string;
  reason: string | null;
  created_at: string;
  community_messages: Message | Message[] | null;
};

function first<T>(value: T | T[] | null) {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export function CommunityChatModeration() {
  const [reports, setReports] = useState<Report[]>([]);
  const [hiddenMessages, setHiddenMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [available, setAvailable] = useState(true);

  async function load() {
    setLoading(true);
    const supabase = createClient();
    const [reportResult, hiddenResult] = await Promise.all([
      supabase
        .from("community_message_reports")
        .select("id,message_id,reason,created_at,community_messages(id,author_id,body,status,created_at)")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("community_messages")
        .select("id,author_id,body,status,created_at")
        .eq("status", "hidden")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    const missingTable = reportResult.error?.code === "42P01" || hiddenResult.error?.code === "42P01";
    setAvailable(!missingTable);
    if (!missingTable && (reportResult.error || hiddenResult.error)) {
      setMessage((reportResult.error ?? hiddenResult.error)?.message ?? "Chat moderation could not be loaded.");
    }
    setReports((reportResult.data as Report[] | null) ?? []);
    setHiddenMessages((hiddenResult.data as Message[] | null) ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function resolve(report: Report, hide: boolean) {
    setBusyId(report.id);
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (hide) {
      const { error } = await supabase.from("community_messages").update({ status: "hidden", updated_at: new Date().toISOString() }).eq("id", report.message_id);
      if (error) {
        setMessage(`The message could not be hidden: ${error.message}`);
        setBusyId(null);
        return;
      }
    }
    const { error } = await supabase.from("community_message_reports").update({
      status: hide ? "reviewed" : "dismissed",
      reviewed_by: user?.id ?? null,
      reviewed_at: new Date().toISOString(),
      moderator_reason: hide ? "Message hidden after review." : "Report dismissed after review.",
    }).eq("id", report.id);
    if (error) setMessage(`The report could not be closed: ${error.message}`);
    else {
      setMessage(hide ? "Message hidden and report closed." : "Report dismissed.");
      await load();
    }
    setBusyId(null);
  }

  async function restore(item: Message) {
    setBusyId(item.id);
    setMessage("");
    const { error } = await createClient().from("community_messages").update({ status: "active", updated_at: new Date().toISOString() }).eq("id", item.id);
    if (error) setMessage(`The message could not be restored: ${error.message}`);
    else {
      setMessage("Chat message restored.");
      setHiddenMessages((current) => current.filter((entry) => entry.id !== item.id));
    }
    setBusyId(null);
  }

  if (loading) return <div className="mt-10 flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-sm text-[var(--text-secondary)]"><Spinner label="Loading chat moderation" /> Loading chat moderation...</div>;

  if (!available) return <section className="mt-10 rounded-xl border border-dashed border-white/15 p-6"><p className="font-semibold">Fellowship Chat moderation</p><p className="mt-2 text-sm text-[var(--text-muted)]">This queue will appear after the one-time community chat database migration is applied.</p></section>;

  return <section className="mt-10">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Live community safety</p><h2 className="mt-1 text-2xl font-bold">Fellowship Chat moderation</h2><p className="mt-2 text-sm text-[var(--text-muted)]">Review member reports and restore messages when a moderation decision changes.</p></div><button type="button" onClick={load} disabled={loading || busyId !== null} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white disabled:opacity-60">↻ Refresh</button></div>
    {message && <p role="status" className="mb-4 rounded-lg border border-white/10 bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-secondary)]">{message}</p>}
    <div className="grid gap-6 lg:grid-cols-2">
      <div><div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Open reports</h3><span className="rounded-full border border-red-400/20 bg-red-400/10 px-2.5 py-1 text-xs text-red-300">{reports.length}</span></div>{reports.length === 0 ? <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-muted)]">No chat reports need attention.</div> : <div className="space-y-3">{reports.map((report) => { const item = first(report.community_messages); return <article key={report.id} className="rounded-xl border border-red-400/20 bg-red-400/5 p-4"><div className="flex justify-between gap-3"><p className="text-xs font-bold uppercase tracking-wide text-red-300">Reported message</p><time className="text-xs text-[var(--text-muted)]">{new Date(report.created_at).toLocaleDateString()}</time></div><p className="mt-3 rounded-lg bg-black/20 p-3 text-sm leading-6 text-[var(--text-secondary)]">{item?.body ?? "This message is no longer available."}</p><p className="mt-3 text-sm text-red-100">Reason: {report.reason || "No reason provided."}</p><div className="mt-4 flex flex-wrap gap-2">{item && <button type="button" onClick={() => void resolve(report, true)} disabled={busyId !== null} className="rounded-lg bg-red-400 px-3 py-2 text-xs font-bold text-black disabled:opacity-60">{busyId === report.id ? "Updating..." : "Hide message"}</button>}<button type="button" onClick={() => void resolve(report, false)} disabled={busyId !== null} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)] disabled:opacity-60">Dismiss report</button></div></article>; })}</div>}</div>
      <div><div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Hidden messages</h3><span className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-[var(--text-muted)]">{hiddenMessages.length}</span></div>{hiddenMessages.length === 0 ? <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-muted)]">No chat messages are hidden.</div> : <div className="space-y-3">{hiddenMessages.map((item) => <article key={item.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4"><div className="flex justify-between gap-3"><p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Hidden message</p><time className="text-xs text-[var(--text-muted)]">{new Date(item.created_at).toLocaleDateString()}</time></div><p className="mt-3 rounded-lg bg-black/20 p-3 text-sm leading-6 text-[var(--text-secondary)]">{item.body}</p><button type="button" onClick={() => void restore(item)} disabled={busyId !== null} className="mt-4 rounded-lg border border-emerald-400/40 px-3 py-2 text-xs font-bold text-emerald-300 disabled:opacity-60">{busyId === item.id ? "Restoring..." : "Restore message"}</button></article>)}</div>}</div>
    </div>
  </section>;
}
