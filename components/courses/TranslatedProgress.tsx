"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { courseWords, translatedPath, type CourseLanguage } from "@/lib/courses/language";
import { lessonList, nextLesson, reviews, reviewDate, type CourseAction, type CourseSnapshot, type LessonRef } from "@/lib/courses/progress";
import { localNumber } from "@/lib/discipleship/labels";
import type { CourseId } from "@/lib/courses/curriculum";
import { tracker } from "./CourseTracker";
import { studyLanguage } from "@/lib/courses/study-language";

const fallback = () => null;
const button = "inline-flex min-h-11 items-center rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-start font-bold text-[var(--teal)] hover:border-current";

export function TranslatedProgress({ locale, titles, study }: {
  locale: CourseLanguage; titles: Record<CourseId, string>; study?: { course: CourseId; lesson: number };
}) {
  const state = useSyncExternalStore(tracker.subscribe, tracker.snapshot, fallback);
  const [changed, setChanged] = useState(false);
  const heading = useId();
  const summary = useRef<HTMLHeadingElement>(null);
  const reviewStatus = useRef<HTMLParagraphElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  const pending = useRef<CourseSnapshot | null>(null);
  const focusAfterUpdate = useRef<"review" | "summary" | null>(null);
  const ui = courseWords[locale];
  const count = state ? Object.keys(state.marks).length : 0;
  const current = lessonList.find(ref => ref.course === study?.course && ref.lesson === study?.lesson);
  const next = state && nextLesson(state.marks, current);
  const review = state && !current ? reviews(state.marks)[0] : undefined;
  const mark = current && state?.marks[current.key];
  const due = mark ? reviewDate(mark) : review?.date;
  const number = (n: number) => localNumber(locale, n);

  // Both actions can remove the focused button. Wait until the updated count
  // or date is in the DOM before moving focus. Background changes never move it.
  useLayoutEffect(() => {
    if (!focusAfterUpdate.current) return;
    const target = focusAfterUpdate.current === "review" ? reviewStatus : summary;
    focusAfterUpdate.current = null;
    target.current?.focus({ preventScroll: true });
  }, [state, changed]);

  function change(action: CourseAction) {
    if (!current || !state) return;
    const updated = tracker.change(current.key, action, mark);
    if (updated && action !== "undo") studyLanguage.select(locale);
    if (action === "review") focusAfterUpdate.current = updated ? "review" : "summary";
    setChanged(!updated);
  }
  function cancelReset() {
    pending.current = null;
    dialog.current?.close();
    (reset.current ?? summary.current)?.focus({ preventScroll: true });
  }
  function clear() {
    // Keep the original confirmation snapshot even if another tab changes
    // the marks while the dialog is open.
    const confirmed = pending.current;
    if (!confirmed) return;
    pending.current = null;
    dialog.current?.close();
    focusAfterUpdate.current = "summary";
    setChanged(!tracker.clear(confirmed));
  }
  function destination(item: LessonRef, label: string) {
    return <Link prefetch={false} href={translatedPath(locale, item.course, item.lesson)}
      className="inline-flex min-h-11 items-center font-bold text-[var(--accent-hover)] underline underline-offset-4">
      {label} · {titles[item.course]} · {ui.lesson} {number(item.lesson)}
    </Link>;
  }

  return <section aria-labelledby={heading} className="my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 print:hidden">
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <h2 id={heading} ref={summary} tabIndex={-1} className="rounded text-lg font-bold text-[var(--cream)]">
        <span role="status" aria-atomic="true">{ui.progress}
          {state && <> · <bdi dir="ltr">{number(count)} / {number(lessonList.length)}</bdi></>}
        </span>
      </h2>
      {!current && count > 0 && <button type="button" ref={reset}
        className="min-h-11 text-start text-sm text-[var(--text-secondary)] underline underline-offset-4 hover:text-white"
        onClick={() => {
          setChanged(false);
          pending.current = state;
          dialog.current?.showModal();
        }}>{ui.reset}</button>}
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
      {current && <button type="button" className={button} disabled={!state} onClick={() => change(mark ? "undo" : "complete")}>
        {mark ? ui.undo : ui.mark}
      </button>}
      {next && destination(next, ui.next)}
    </div>
    <div className="mt-1 text-[var(--teal)]">
      <p role="status" aria-atomic="true" tabIndex={-1} ref={reviewStatus} className="rounded">
        {state && due && due > state.today && <>
          {ui.date} · <time dateTime={due}>{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(due + "T00:00:00Z"))}</time>
        </>}
      </p>
      {state && due && due <= state.today && (review ? destination(review, ui.review)
        : <button type="button" className={button} onClick={() => change("review")}>{ui.reviewed}</button>)}
    </div>
    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{ui.local}</p>
    {state?.temporary && <p role="alert">{ui.temporary}</p>}
    {changed && <p role="alert">{ui.changed}</p>}
    {!current && <dialog ref={dialog} aria-labelledby={heading + "-reset"}
      onCancel={event => { event.preventDefault(); cancelReset(); }}
      className="m-auto max-h-[90dvh] w-[min(26rem,calc(100%-2rem))] overflow-auto rounded-2xl border border-white/15 bg-[var(--bg-secondary)] p-6 text-start text-white shadow-2xl backdrop:bg-black/70">
      <p id={heading + "-reset"} className="text-lg font-semibold leading-7 text-[var(--cream)]">{ui.confirmReset}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="min-h-11 rounded-xl border border-white/25 px-4 py-2 font-semibold hover:border-white" onClick={cancelReset}>{ui.cancel}</button>
        <button type="button" className="min-h-11 rounded-xl bg-[var(--coral)] px-4 py-2 font-bold text-black hover:brightness-110" onClick={clear}>{ui.clear}</button>
      </div>
    </dialog>}
  </section>;
}
