"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type Appeal = { id: string; user_id: string; reason: string; created_at: string; profiles?: { display_name: string | null; username: string | null } | { display_name: string | null; username: string | null }[] | null };

function profileName(value: Appeal["profiles"]) {
  const profile = Array.isArray(value) ? value[0] : value;
  return profile?.display_name || profile?.username || "Community member";
}

export function AppealsQueue() {
  const [appeals, setAppeals] = useState<Appeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const { data, error } = await createClient().from("appeals").select("id,user_id,reason,created_at,profiles(display_name,username)").eq("status", "open").order("created_at", { ascending: true }).limit(100);
    if (error) setMessage(error.message);
    setAppeals((data as Appeal[] | null) ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function review(appeal: Appeal, status: "approved" | "denied") {
    setBusy(appeal.id);
    setMessage("");
    try {
      const result = await createClient().rpc("review_member_appeal", { appeal_id: appeal.id, decision: status });
      if (result.error) throw new Error(result.error.code === "PGRST202" || result.error.code === "42883"
        ? "Appeal review needs the browsing-reliability.sql database update. No changes were made."
        : result.error.message);
      if (result.data !== appeal.id) throw new Error("Review was not confirmed. Refresh the queue before trying again.");
      setAppeals((current) => current.filter((item) => item.id !== appeal.id));
      setMessage(status === "approved" ? "Appeal approved and account restored." : "Appeal denied.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Review could not be confirmed. Refresh the queue.");
    } finally {
      setBusy(null);
    }
  }

  if (loading) return <section className="mt-10 flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 text-sm text-[var(--text-secondary)]"><Spinner label="Loading appeals" /> Loading appeals...</section>;
  return <section className="mt-10 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Member care</p><h2 className="mt-1 text-2xl font-bold">Appeals</h2></div><button type="button" onClick={load} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">↻ Refresh</button></div>{message && <p role="status" className="mt-4 rounded-lg border border-white/10 p-3 text-sm text-[var(--text-secondary)]">{message}</p>}{appeals.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-secondary)]">No open appeals.</p> : <div className="mt-5 space-y-4">{appeals.map((appeal) => <article key={appeal.id} className="rounded-xl border border-white/10 bg-black/10 p-4"><div className="flex flex-wrap justify-between gap-3"><div><p className="font-bold">{profileName(appeal.profiles)}</p><p className="mt-1 text-xs text-[var(--text-muted)]">Submitted {new Date(appeal.created_at).toLocaleString()}</p></div><span className="text-xs text-[var(--text-muted)]">{appeal.user_id}</span></div><p className="mt-4 whitespace-pre-line text-sm leading-6 text-[var(--text-secondary)]">{appeal.reason}</p><div className="mt-4 flex gap-2"><button type="button" onClick={() => review(appeal, "approved")} disabled={busy !== null} className="rounded-lg bg-green-500 px-3 py-2 text-xs font-bold text-black disabled:opacity-60">Approve & restore</button><button type="button" onClick={() => review(appeal, "denied")} disabled={busy !== null} className="rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300 disabled:opacity-60">Deny appeal</button></div></article>)}</div>}</section>;
}
