"use client";

import { useEffect, useRef, useState } from "react";
import { weeklyReminder } from "@/lib/learn/weekly-reminder";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// The server resolves the canonical origin, including Vercel's production
// hostname, which is not available in a browser environment.
export function WeeklyReminder({ origin }: { origin: string }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [day, setDay] = useState(1);
  const [time, setTime] = useState("09:00");
  const [now, setNow] = useState<Date | null>(null);
  const reminder = now && weeklyReminder(now, day, time, origin);
  const next = reminder && "first" in reminder ? reminder.first.getTime() : null;

  useEffect(() => {
    const element = panel.current!;
    const sync = () => setNow(element.open ? new Date() : null);
    // Account for a panel already open when React hydrates. Wake again only
    // when the chosen start passes or the reader returns to the page.
    const timer = next !== null ? window.setTimeout(sync, Math.max(0, next - Date.now()) + 50)
      : element.open && !now ? window.setTimeout(sync, 0) : undefined;
    element.addEventListener("toggle", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      element.removeEventListener("toggle", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [next, now]);

  return (
    <details ref={panel} className="ga-surface group/reminder @container min-w-0 rounded-2xl">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl p-4 hover:bg-white/[0.03] @lg:px-5 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--teal-glow)] text-[var(--teal)]">
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v4M7 2v4m9-4v4M3 9h17" />
            <circle cx="17" cy="17" r="5" /><path d="M17 14.5V17l1.5 1" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block font-bold text-[var(--cream)]">Weekly reading reminder</span>
          <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">Optional · 10 minutes a week for 4 weeks</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="ml-auto size-5 shrink-0 text-[var(--teal)] transition-transform group-open/reminder:rotate-180">
          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="mx-4 border-t border-white/10 py-4 @lg:mx-5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-[1_1_10rem] text-sm font-semibold">
            Day of the week
            <select className="ga-control mt-1.5 block min-h-11 w-full px-3 text-base font-normal" autoComplete="off" value={day}
              onChange={event => { setDay(Number(event.target.value)); setNow(new Date()); }}>
              {days.map((name, index) => <option key={name} value={(index + 1) % 7}>{name}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[1_1_8rem] text-sm font-semibold">
            Local time
            <input type="time" step={60} autoComplete="off" required value={time}
              className="ga-control mt-1.5 block min-h-11 w-full min-w-0 px-3 text-base font-normal"
              onChange={event => { setTime(event.target.value); setNow(new Date()); }} />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--teal)]/[0.07] p-3">
          <div role="status" aria-atomic="true" className="min-w-0 flex-[1_1_14rem] text-sm leading-6">
            {!reminder ? "Choose a time to preview your first reading." : "error" in reminder ? (
              <span className="text-[var(--coral)]">{reminder.error}</span>
            ) : (
              <>
                <span className="block font-semibold text-[var(--teal)]">First reading</span>
                <time dateTime={reminder.first.toISOString()}>
                  {reminder.first.toLocaleDateString("en-GB", { dateStyle: "full" })} at {time}
                </time>
                <span className="block text-[var(--text-secondary)]">Weekly until {reminder.last.toLocaleDateString("en-GB", { dateStyle: "long" })}</span>
              </>
            )}
          </div>
          {reminder && "calendar" in reminder && (
            <a href={"data:text/calendar;charset=utf-8," + encodeURIComponent(reminder.calendar)} download="gospelarrow-weekly-reading.ics"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--teal)] px-4 py-2 text-sm font-bold text-[#132a21] hover:bg-[var(--cream)]">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                <path d="M10 2v10m-4-4 4 4 4-4M3 13v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" />
              </svg>
              Download .ics<span className="sr-only"> calendar file for four weekly readings</span>
            </a>
          )}
        </div>
        <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
          Open the file in your calendar to add the four readings. To stop, delete the whole series in your calendar.
        </p>
        <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">Your calendar controls alerts. GospelArrow doesn’t store the time you choose.</p>
      </div>
    </details>
  );
}
