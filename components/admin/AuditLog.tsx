"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type Audit = { id: string; action: string; target_type: string; target_id: string | null; details: Record<string, unknown> | null; created_at: string; profiles?: { display_name: string | null; username: string | null } | { display_name: string | null; username: string | null }[] | null };

function actorName(value: Audit["profiles"]) {
  const profile = Array.isArray(value) ? value[0] : value;
  return profile?.display_name || profile?.username || "System/admin";
}

export function AuditLog() {
  const [items, setItems] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await createClient().from("moderation_audit_log").select("id,action,target_type,target_id,details,created_at,profiles(display_name,username)").order("created_at", { ascending: false }).limit(50);
    setItems((data as Audit[] | null) ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);
  return <section className="mt-10 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Accountability</p><h2 className="mt-1 text-2xl font-bold">Moderation activity</h2><p className="mt-2 text-sm text-[var(--text-muted)]">Every role, status, post, comment, and report change is retained here.</p></div><div className="flex gap-2"><button type="button" onClick={() => setOpen((value) => !value)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">{open ? "Hide log" : "View log"}</button><button type="button" aria-label="Refresh moderation activity" title="Refresh" onClick={() => void load()} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">↻</button></div></div>{open && (loading ? <div className="mt-5 flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Spinner label="Loading audit log" /> Loading...</div> : items.length === 0 ? <p className="mt-5 text-sm text-[var(--text-muted)]">No moderation activity recorded yet.</p> : <div className="mt-5 divide-y divide-white/10">{items.map((item) => <details key={item.id} className="group py-3"><summary className="flex cursor-pointer list-none flex-wrap justify-between gap-3 text-sm"><span><span className="font-semibold">{actorName(item.profiles)}</span> <span className="text-[var(--text-secondary)]">{item.action} {item.target_type}</span></span><time className="text-xs text-[var(--text-muted)]">{new Date(item.created_at).toLocaleString()}</time></summary><div className="mt-2 rounded-lg border border-white/10 bg-black/10 p-3 text-xs text-[var(--text-muted)]"><p>Target: {item.target_id ?? "No target ID"}</p><pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words">{JSON.stringify(item.details ?? {}, null, 2)}</pre></div></details>)}</div>)}</section>;
}
