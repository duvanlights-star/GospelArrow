"use client";

import { useState } from "react";
import { returnReminder, suggestedReturn, type ReturnKind } from "@/lib/learning/review-reminder";

// Keep the calendar independent of the private writing controls.
export function ReviewReminder({ kind, origin }: { kind: ReturnKind; origin: string }) {
  const [now, setNow] = useState<Date>();
  const [day, setDay] = useState("");
  const [time, setTime] = useState("09:00");
  const reminder = now && returnReminder(now, kind, day, time, origin);
  const field = "ga-control mt-1 block min-h-11 w-full min-w-0 max-w-full rounded-xl px-2 text-base";
  return <details className="mt-6 min-w-0 rounded-2xl border border-white/15 px-4 print:hidden"
    onToggle={event => {
      if (!event.currentTarget.open) return;
      const current = new Date();
      setNow(current);
      if (!day) setDay(suggestedReturn(current, kind));
    }}>
    <summary className="min-h-12 cursor-pointer py-3 font-bold text-[var(--teal)]">Set a return reminder</summary>
    <div className="space-y-3 pb-4 text-sm leading-6">
      <p>Make time for a ten-minute pause. Your calendar entry is called <strong>Time to reflect</strong>. Your answers and chosen theme stay out of the file.</p>
      <div className="flex flex-wrap gap-3">
        <label className="min-w-0 flex-[1_1_10rem] font-semibold">Date
          <input type="date" autoComplete="off" required value={day} className={field}
            onChange={event => { setDay(event.target.value); setNow(new Date()); }} />
        </label>
        <label className="min-w-0 flex-[1_1_8rem] font-semibold">Local time
          <input type="time" step={60} autoComplete="off" required value={time} className={field}
            onChange={event => { setTime(event.target.value); setNow(new Date()); }} />
        </label>
      </div>
      <div role="status" aria-atomic="true">
        {reminder?.error && <span className="text-[var(--coral)]">{reminder.error}</span>}
        {reminder?.at && <time dateTime={day + "T" + time} className="font-semibold text-[var(--cream)]">
          {reminder.at.toLocaleDateString("en-GB", { dateStyle: "full" })} at {time}
        </time>}
      </div>
      {reminder?.calendar && <a className="inline-flex min-h-11 items-center rounded-xl bg-[var(--teal)] px-4 py-2 font-bold text-[#132a21] hover:bg-[var(--cream)]"
        download="time-to-reflect.ics" href={"data:text/calendar;charset=utf-8," + encodeURIComponent(reminder.calendar)}
        onClick={event => {
          if (reminder.at.getTime() <= Date.now()) {
            event.preventDefault();
            setNow(new Date());
          }
        }}>Download reminder (.ics)</a>}
      <p className="text-[var(--text-secondary)]">
        Open the file in your calendar to add one event. {reminder?.url && (kind === "plan"
          ? "It links to the reading plans on GospelArrow. " : "It links to the current questions on GospelArrow. ")}
        Your calendar controls the alert at the start. Others with access may see the event. Delete it there to cancel.
      </p>
    </div>
  </details>;
}
