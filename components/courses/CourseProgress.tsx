"use client";

import Link from "next/link";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import type { CourseId } from "@/lib/courses/curriculum";
import { courseOrder, lessonPath, lessonsPerCourse } from "@/lib/courses/paths";
import {
  lessonList, nextLesson, reviewDate, reviews,
  type CourseAction, type CourseSnapshot, type LessonRef,
} from "@/lib/courses/progress";

import { tracker } from "./CourseTracker";
import { studyLanguage } from "@/lib/courses/study-language";
const serverSnapshot = () => null;
const titles: Record<CourseId, string> = {
  promise: "Abraham and Sarah", jesus: "The way of Jesus", church: "Life together in Christ",
};
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const note = "text-sm leading-6 text-[var(--text-secondary)]";
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-70";

function Day({ value }: { value: string }) {
  return <time dateTime={value}>{dateFormat.format(new Date(value + "T00:00:00Z"))}</time>;
}

function LessonLink({ item, label }: { item: LessonRef; label: string }) {
  return (
    <Link href={{ pathname: lessonPath(item.course, item.lesson) }} prefetch={false} className={link}>
      <span>{label} · {titles[item.course]} · Lesson {item.lesson}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

function Overview({ state }: { state: CourseSnapshot }) {
  const { marks, today } = state;
  const next = nextLesson(marks);
  const queue = reviews(marks);
  const due = queue.filter(item => item.date <= today);
  return (
    <>
      <ul className="mt-3 grid gap-2 @2xl:grid-cols-3">
        {courseOrder.map(course => {
          const count = lessonList.filter(item => item.course === course && marks[item.key]).length;
          return (
            <li key={course} className="rounded-xl border border-white/10 bg-black/10 px-3 py-2.5">
              <div className="flex items-start justify-between gap-2 text-sm">
                <span className="font-semibold">{titles[course]}</span>
                <span className="shrink-0 text-[var(--teal)] tabular-nums">{count} of {lessonsPerCourse}</span>
              </div>
              <div aria-hidden="true" className="mt-2 flex gap-1">
                {Array.from({ length: lessonsPerCourse }, (_, i) =>
                  <span key={i} className={"h-1.5 flex-1 rounded-full " + (i < count ? "bg-[var(--teal)]" : "bg-white/15")} />)}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1">
        {next && <LessonLink item={next} label={queue.length ? "Resume" : "Start"} />}
        {due.length > 0 ? <LessonLink item={due[0]} label="Revisit" /> : queue.length > 0 && (
          <p className={note}>Next suggested review · <Day value={queue[0].date} /> · {titles[queue[0].course]}, lesson {queue[0].lesson}</p>
        )}
      </div>
      {due.length > 1 && <details>
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[var(--teal)]">More lessons to revisit ({due.length - 1})</summary>
        <ul>{due.slice(1).map(item => <li key={item.key}><LessonLink item={item} label="Revisit" /></li>)}</ul>
      </details>}
      <p className={note}>If you’d like to revisit a reading, we’ll suggest it after a week and then 30 days after each review.</p>
    </>
  );
}

type Props = { course: CourseId; lesson: number } | { course?: never; lesson?: never };

export function CourseProgress({ course, lesson }: Props) {
  const state = useSyncExternalStore(tracker.subscribe, tracker.snapshot, serverSnapshot);
  const current = lessonList.find(item => item.course === course && item.lesson === lesson);
  const mark = current && state?.marks[current.key];
  const next = current && state && nextLesson(state.marks, current);
  const date = mark && reviewDate(mark);
  const count = state ? Object.keys(state.marks).length : 0;
  const [changed, setChanged] = useState(false);
  const id = useId();
  const status = useRef<HTMLParagraphElement>(null);
  const review = useRef<HTMLParagraphElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<CourseSnapshot | null>(null);

  function change(action: CourseAction) {
    if (!current || !state) return;
    const updated = tracker.change(current.key, action, mark);
    if (updated && action !== "undo") studyLanguage.select("en");
    setChanged(!updated);
    if (action === "review") review.current?.focus({ preventScroll: true });
  }

  function clear() {
    if (!pending.current) return;
    setChanged(!tracker.clear(pending.current));
    pending.current = null;
    dialog.current?.close();
    status.current?.focus({ preventScroll: true });
  }

  return (
    <section aria-labelledby={id} className="ga-surface @container min-w-0 rounded-2xl p-4 sm:p-5 print:hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h2 id={id} className="ga-display text-2xl text-[var(--cream)]">Course progress</h2>
        <p role="status" aria-atomic="true" ref={status} tabIndex={-1} className="rounded text-sm font-semibold text-[var(--teal)]">
          {state ? count + " of " + lessonList.length + " lessons complete" : "Three courses · " + lessonList.length + " lessons"}
        </p>
        {!current && count > 0 && <button type="button" className="min-h-11 text-sm text-[var(--text-secondary)] underline underline-offset-4 hover:text-white @lg:ms-auto"
          onClick={() => {
            setChanged(false);
            pending.current = state;
            dialog.current?.showModal();
          }}>Reset course progress</button>}
      </div>
      {current ? (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" className={button} disabled={!state} onClick={() => change(mark ? "undo" : "complete")}>
              {mark && <span aria-hidden="true">✓</span>}{mark ? "Undo completion" : "Mark lesson complete"}
            </button>
            {next && <LessonLink item={next} label="Next lesson" />}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4">
            <p role="status" aria-atomic="true" ref={review} tabIndex={-1} className={note + " rounded"}>
              {state && date && mark && <>
                {mark.reviewed ? <>Reviewed <Day value={mark.reviewed} /></> : <>Completed <Day value={mark.completed} /></>}
                {date <= state.today ? " · Revisit whenever you like." : <> · Suggested review <Day value={date} /></>}
              </>}
            </p>
            {date && state && date <= state.today && <button type="button" className={button} onClick={() => change("review")}>Mark reviewed</button>}
          </div>
        </div>
      ) : state && <Overview state={state} />}
      <p className="mt-3 text-xs leading-5 text-[var(--text-secondary)]">
        Marks and dates stay in this browser, even when signed in. Anyone using it can see them. Answers and notes aren’t saved.
      </p>
      {state?.temporary && <p role="alert" className="mt-2 text-sm leading-6 text-[var(--coral)]">
        Browser storage is unavailable. Progress in this tab is temporary. Earlier marks may return when you reload.
      </p>}
      {changed && <p role="alert" className="mt-2 text-sm leading-6 text-[var(--coral)]">Progress changed. Please check the latest marks before trying again.</p>}
      {!current && (
        <dialog ref={dialog} onClose={() => { pending.current = null; }} aria-labelledby={id + "-clear"}
          className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border border-white/15 bg-[var(--bg-secondary)] p-6 text-white shadow-2xl backdrop:bg-black/70">
          <p id={id + "-clear"} className="text-lg font-semibold text-[var(--cream)]">Clear completion and review dates for all three courses in this browser?</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="min-h-11 rounded-xl border border-white/25 px-4 py-2 font-semibold hover:border-white" onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="button" className="min-h-11 rounded-xl bg-[var(--coral)] px-4 py-2 font-bold text-black hover:brightness-110" onClick={clear}>Clear course progress</button>
          </div>
        </dialog>
      )}
    </section>
  );
}
