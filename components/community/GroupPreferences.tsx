"use client";

import Link from "next/link";
import { eventOccurrence, eventTime } from "@/lib/community/events";
import { useReading } from "@/components/learn/ReadingProvider";
import { ReadingStatus } from "@/components/learn/ReadingControls";

const link = "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--accent-hover)] hover:underline underline-offset-4";

export function EventSave({ group, date }: { group: string; date: string }) {
  const { state, ready, busy, toggleSaved, scope, error } = useReading();
  const id = `event:${group}:${date}`;
  const saved = state.saved.includes(id);
  const event = eventOccurrence(group, date);
  if (!event) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-semibold text-[var(--teal)] hover:border-[var(--teal)] disabled:opacity-70"
        aria-pressed={saved} disabled={!ready || busy} onClick={() => toggleSaved(id)}>
        {saved ? "✓ Saved · Remove" : "Save event"}
        <span className="sr-only"> · {event.title} · {eventTime(event).date} UTC</span>
      </button>
      {saved && <Link className={link} href="/learn?section=library">My library →</Link>}
      <div role="status" className="text-xs leading-5 text-[var(--text-secondary)]">
        {ready && !error && (busy ? "Saving…" : scope === "session" ? "Temporary for this visit" :
          scope === "account" ? "Private to your account" : "In this browser only")}
      </div>
      <ReadingStatus errorsOnly announce />
    </div>
  );
}

export function SavedEvents() {
  const { state, busy, toggleSaved } = useReading();
  const events = state.saved.filter(id => id.startsWith("event:")).map(id => {
    const [, group, date] = id.split(":");
    return { id, event: eventOccurrence(group, date) };
  }).sort((a,b) => (a.event?.startsAt ?? "").localeCompare(b.event?.startsAt ?? ""));
  return (
    <section className="border-t border-white/10 pt-5">
      <h2 className="ga-display text-2xl text-[var(--cream)]">Saved prayer times</h2>
      {!events.length && <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Save a date from the prayer calendar to find the reading and group here.</p>}
      <ul className="my-2 divide-y divide-white/10">
        {events.map(({ id, event }) => (
          <li key={id} className="flex items-center justify-between gap-4 py-2 text-sm">
            {event ? <Link className="flex min-h-11 flex-col gap-1 text-[var(--accent-hover)] hover:underline" href={event.path}>
              <strong>{event.title}</strong>
              <time className="text-xs text-[var(--text-secondary)]" dateTime={event.startsAt}>{eventTime(event).date} · {eventTime(event).time} UTC</time>
            </Link> : <span>Event unavailable</span>}
            <button type="button" className="min-h-11 font-semibold underline" disabled={busy} onClick={() => toggleSaved(id)}>
              Remove<span className="sr-only"> {event?.title} {event?.date} from saved events</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-x-6">
        <Link className={link} href="/community/events">Prayer calendar →</Link>
        <Link className={link} href="/community/groups">Prayer groups →</Link>
      </div>
    </section>
  );
}
