"use client";

import Link from "next/link";
import { ReadingCompletion, ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { guideProgress } from "@/lib/learn/return";
import type { WeeklyGuideData } from "@/lib/learn/weeks";
import { recommend, savedOutsidePaths, type PlanReading, type Track } from "@/lib/learning/dashboard";
import { pathPreview } from "@/lib/learning/preview";

const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export function DailyProgress({ id }: { id: string }) {
  return <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
    <ReadingCompletion id={id} />
    <p className="text-xs leading-5 text-[var(--text-secondary)]">This updates the same reading in My library and your plans.</p>
  </div>;
}

export function SuggestedReading({ tracks, outside = [], compact = false, skipPrimary = false }: {
  tracks: Track[]; outside?: PlanReading[]; compact?: boolean; skipPrimary?: boolean;
}) {
  const { ready, state, error, busy } = useReading();
  const suggestion = ready ? recommend(tracks, state) : null;
  const extra = ready && savedOutsidePaths(outside, state);
  return <>
    {!skipPrimary && (suggestion ? <Suggestion {...suggestion} compact={compact} busy={busy} /> : error ? <ReadingStatus announce /> :
      <p role="status" className="leading-7">Finding your next reading…</p>)}
    {extra && <div className="mt-4 border-t border-white/15 pt-3">
      <p className="text-xs font-bold tracking-wide text-[var(--text-secondary)]">Saved outside your learning paths</p>
      {extra.plans.map(plan => <Link key={plan.href} href={plan.href} prefetch={false}
        className="mt-1 flex min-h-11 flex-col justify-center text-sm hover:underline">
        <strong className="text-[var(--teal)]">{extra.title} →</strong>
        <span className="text-[var(--text-secondary)]">{plan.title} · Day {plan.day}</span>
      </Link>)}
    </div>}
    {!compact && <div className="mt-2 flex flex-wrap gap-x-5">
      <Link href="/learn/path" prefetch={false} className={link}>My learning path</Link>
      <Link href="/courses" prefetch={false} className={link}>Deeper Bible courses</Link>
    </div>}
  </>;
}

function Suggestion({ reading, track, finishedFocus, saved, done, compact, busy }: ReturnType<typeof recommend> & { compact: boolean; busy: boolean }) {
  if (!reading) return <p role="status" className="leading-7">You’ve explored all four paths. Revisit a favourite or choose a deeper course.</p>;
  return <>
    <div role="status" className="leading-7">
      <p className="text-sm font-bold text-[var(--teal)]">{track.label} · {done} of {track.sessions.length} complete</p>
      <h3 className="mt-2 text-xl font-bold text-[var(--cream)]">{reading.title}</h3>
      <p className="text-sm">{reading.passage}</p>
      {(!compact || finishedFocus || saved) && <p className={"mt-2 text-sm leading-6 text-[var(--text-secondary)]" + (!finishedFocus && !saved ? " hidden @md:block" : "")}>
        {finishedFocus ? "You’ve finished your focus. Try a reading from another path." : saved
          ? "You saved this reading in My library and haven’t completed it yet."
          : "The next unfinished reading in your library focus."}
      </p>}
    </div>
    <Link href="/learn/path?continue=1#path-name" prefetch={false} aria-disabled={busy}
      onNavigate={event => {
        if (busy) return event.preventDefault();
        pathPreview.update({ focus: track.id, reading: reading.id });
      }}
      className="mt-3 inline-flex min-h-11 scroll-mb-6 items-center rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)] aria-disabled:cursor-wait">
      Open this reading<span className="sr-only"> · {reading.title}</span><span aria-hidden="true">&nbsp;→</span>
    </Link>
  </>;
}

export function WeeklyPractice({ guide }: { guide: WeeklyGuideData }) {
  const { ready, state, error } = useReading();
  const next = ready ? guideProgress(guide.slug, state.completed).next : 0;
  return <>
    <p className="font-bold text-[var(--cream)]">{guide.title}</p>
    <p className="my-1 text-sm leading-6 text-[var(--text-secondary)]">
      {!ready ? (error ? "Progress unavailable. You can still open the guide." : "Read, pray and serve")
        : next ? guide.steps[next - 1].practice : "All three practices are complete. Take a moment to reflect."}
    </p>
    <Link href={`/learn/week?guide=${guide.slug}${ready && next ? "#practice-" + next : ""}`} className={link + " mr-5"} prefetch={false}>
      {ready && next ? "Continue with practice " + next : "Open weekly guide"} →
    </Link>
  </>;
}
