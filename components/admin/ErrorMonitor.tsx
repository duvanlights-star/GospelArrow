"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type ErrorEvent = { id: string; message: string; digest: string | null; path: string | null; created_at: string };

export function ErrorMonitor() {
  const [events, setEvents] = useState<ErrorEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await createClient().from("client_error_events").select("id,message,digest,path,created_at").order("created_at", { ascending: false }).limit(25);
    if (error) {
      const missing = error.message.toLowerCase().includes("client_error_events") || error.code === "PGRST205";
      setMessage(missing ? "Run supabase/error-monitoring.sql to enable saved error history. Hosting logs remain active." : "Error history is temporarily unavailable.");
    } else {
      setMessage("");
      setEvents((data as ErrorEvent[] | null) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  return <section className="mt-10 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Reliability</p><h2 className="mt-1 text-2xl font-bold">Error monitoring</h2><p className="mt-2 text-sm text-[var(--text-muted)]">Recent browser errors reported by GospelArrow.</p></div><div className="flex gap-2"><button type="button" onClick={() => { setOpen((value) => !value); if (!open) void load(); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">{open ? "Hide errors" : "View errors"}</button><button type="button" aria-label="Refresh error history" title="Refresh" onClick={() => void load()} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">↻</button></div></div>{message && <p role="status" className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200">{message}</p>}{open && (loading ? <div className="mt-5 flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Spinner label="Loading error history" /> Loading...</div> : events.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-secondary)]">No saved client errors.</p> : <div className="mt-5 divide-y divide-white/10">{events.map((event) => <details key={event.id} className="py-3"><summary className="flex cursor-pointer flex-wrap justify-between gap-3 text-sm"><span className="min-w-0 truncate font-semibold">{event.message}</span><time className="text-xs text-[var(--text-muted)]">{new Date(event.created_at).toLocaleString()}</time></summary><div className="mt-2 rounded-lg border border-white/10 bg-black/10 p-3 text-xs text-[var(--text-muted)]"><p>Path: {event.path || "Unknown"}</p>{event.digest && <p className="mt-1">Digest: {event.digest}</p>}</div></details>)}</div>)}</section>;
}
