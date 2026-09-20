"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type SpamEvent = {
  id: string;
  actor_id: string | null;
  event_type: "duplicate_post" | "post_rate_limit";
  content_type: string | null;
  title: string | null;
  created_at: string;
  profiles?: { display_name: string | null; username: string | null } | { display_name: string | null; username: string | null }[] | null;
};

function actorName(value: SpamEvent["profiles"], actorId: string | null) {
  const profile = Array.isArray(value) ? value[0] : value;
  return profile?.display_name || profile?.username || actorId || "Unknown account";
}

function eventLabel(event: SpamEvent["event_type"]) {
  return event === "duplicate_post" ? "Duplicate submission blocked" : "Submission rate limit reached";
}

export function SpamAttempts() {
  const [events, setEvents] = useState<SpamEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await createClient().from("spam_events").select("id,actor_id,event_type,content_type,title,created_at,profiles(display_name,username)").order("created_at", { ascending: false }).limit(100);
    if (error) {
      console.error("Could not load spam attempts", error);
      setMessage("Spam monitoring is temporarily unavailable. Please try again later.");
    }
    setEvents((data as SpamEvent[] | null) ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  return <section className="mt-10 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Abuse prevention</p><h2 className="mt-1 text-2xl font-bold">Spam attempts</h2><p className="mt-2 text-sm text-[var(--text-muted)]">Blocked duplicate submissions and post rate-limit attempts.</p></div><div className="flex gap-2"><button type="button" onClick={() => setOpen((value) => !value)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">{open ? "Hide attempts" : "View attempts"}</button><button type="button" onClick={() => void load()} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">↻</button></div></div>{message && <p role="alert" className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200">{message}</p>}{open && (loading ? <div className="mt-5 flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Spinner label="Loading spam attempts" /> Loading...</div> : events.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-secondary)]">No blocked attempts have been recorded.</p> : <div className="mt-5 divide-y divide-white/10">{events.map((event) => <div key={event.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><p className="font-semibold">{actorName(event.profiles, event.actor_id)}</p><p className="mt-1 text-[var(--text-secondary)]">{eventLabel(event.event_type)}{event.content_type ? ` · ${event.content_type}` : ""}{event.title ? ` · ${event.title}` : ""}</p></div><time className="text-xs text-[var(--text-muted)]">{new Date(event.created_at).toLocaleString()}</time></div>)}</div>)}</section>;
}
