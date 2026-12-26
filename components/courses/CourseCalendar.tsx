"use client";

import { useRef, useState } from "react";
import { studyCalendar } from "@/lib/courses/calendar";
import { courseOrder } from "@/lib/courses/paths";
import type { CourseId } from "@/lib/courses/curriculum";

type Schedule = ReturnType<typeof studyCalendar>;

export function CourseCalendar({ titles, origin }: { titles: Record<CourseId, string>; origin: string }) {
  const [result, setResult] = useState<Schedule | undefined>(undefined);
  const start = useRef<HTMLInputElement>(null);
  const control = "ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-lg px-3 text-base";
  return <section id="schedule" className="mt-8 scroll-mt-24 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 sm:p-7">
    <h2 className="ga-display text-3xl text-[var(--cream)]">Make time to return</h2>
    <p className="mt-3 max-w-3xl leading-7 text-[var(--text-secondary)]">
      Choose a pace, then import the file into your calendar. Each all-day entry links to one lesson. GospelArrow doesn’t receive the date or send reminders.
    </p>
    <form className="mt-5 grid min-w-0 items-end gap-4 @lg:grid-cols-2 @5xl:grid-cols-[1.65fr_1fr_1fr_auto]"
      onChange={() => setResult(undefined)} onSubmit={event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setResult(studyCalendar(form.get("course") as CourseId | "all", start.current?.value ?? "", Number(form.get("pace")), origin, new Date()));
      }}>
      <label className="min-w-0 text-sm font-bold">Course
        <select name="course" className={control}>
          <option value="all">All 12 lessons</option>
          {courseOrder.map(id => <option key={id} value={id}>{titles[id]}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm font-bold">Start date
        {/* Unnamed so even a submission before hydration omits the private date. */}
        <input required ref={start} type="date" className={control} />
      </label>
      <label className="min-w-0 text-sm font-bold">Pace
        <select name="pace" className={control}>
          <option value="7">Every week</option>
          <option value="14">Every two weeks</option>
        </select>
      </label>
      <button className="min-h-12 rounded-lg bg-[var(--accent-hover)] px-4 py-2 font-bold text-[#211d09]">Preview dates</button>
    </form>
    <div role="status" className="mt-3 text-[var(--teal)]">
      {result === null && <p>Choose today or a later date that leaves enough time for the course.</p>}
      {result && <p>{result.count} readings, ending {new Date(result.last + "T00:00:00Z").toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}.</p>}
    </div>
    {result && <a className="inline-flex min-h-11 items-center font-bold text-[var(--accent-hover)] underline underline-offset-4"
      download="GospelArrow-study-plan.ics" href={"data:text/calendar;charset=utf-8," + encodeURIComponent(result.calendar)}>Download calendar file</a>}
    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Check your calendar’s sharing settings first. Import once to avoid duplicates. You can move or remove dates there.</p>
  </section>;
}
