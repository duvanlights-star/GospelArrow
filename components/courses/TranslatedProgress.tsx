"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { courseWords, translatedPath, type CourseLanguage } from "@/lib/courses/language";
import { lessonList, nextLesson, reviews, reviewDate, type CourseAction, type LessonRef } from "@/lib/courses/progress";
import { localNumber } from "@/lib/discipleship/labels";
import type { CourseId } from "@/lib/courses/curriculum";
import { tracker } from "./CourseTracker";

const fallback = () => null;
const button = "inline-flex min-h-11 items-center rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-start font-bold text-[var(--teal)] hover:border-current";

export function TranslatedProgress({ locale, titles, study }: {
  locale: CourseLanguage; titles: Record<CourseId, string>; study?: { course: CourseId; lesson: number };
}) {
  const state = useSyncExternalStore(tracker.subscribe, tracker.snapshot, fallback);
  const [changed, setChanged] = useState(false);
  const ui = courseWords[locale];
  const current = lessonList.find(ref => ref.course === study?.course && ref.lesson === study?.lesson);
  const next = state && nextLesson(state.marks, current);
  const review = state && !current ? reviews(state.marks)[0] : undefined;
  const mark = current && state?.marks[current.key];
  const due = mark ? reviewDate(mark) : review?.date;
  const number = (n: number) => localNumber(locale, n);
  function change(action: CourseAction) {
    if (current) setChanged(!tracker.change(current.key, action, mark));
  }
  function destination(item: LessonRef, label: string) {
    return <Link prefetch={false} href={translatedPath(locale, item.course, item.lesson)}
      className="inline-flex min-h-11 items-center font-bold text-[var(--accent-hover)] underline underline-offset-4">
      {label} · {titles[item.course]} · {ui.lesson} {number(item.lesson)}
    </Link>;
  }

  return <section className="my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 print:hidden">
    <h2 className="text-lg font-bold text-[var(--cream)]">{ui.progress}
      <span role="status">{state && <> · <bdi dir="ltr">{number(Object.keys(state.marks).length)} / {number(lessonList.length)}</bdi></>}</span>
    </h2>
    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
      {current && <button className={button} disabled={!state} onClick={() => change(mark ? "undo" : "complete")}>
        {mark ? ui.undo : ui.mark}
      </button>}
      {next && destination(next, ui.next)}
    </div>
    <div role="status" className="mt-1 text-[var(--teal)]">
      {state && due && (due > state.today
        ? <p>{ui.date} · <time dateTime={due}>{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(due + "T00:00:00Z"))}</time></p>
        : review ? destination(review, ui.review)
          : <button className={button} onClick={() => change("review")}>{ui.reviewed}</button>)}
    </div>
    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{ui.local}</p>
    {state?.temporary && <p role="alert">{ui.temporary}</p>}
    {changed && <p role="alert">{ui.changed}</p>}
  </section>;
}
