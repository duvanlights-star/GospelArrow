"use client";

import Link from "next/link";
import { ReadingCompletion } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { guideProgress } from "@/lib/learn/return";
import type { WeeklyGuideData } from "@/lib/learn/weeks";
import { recommend, type Track } from "@/lib/learning/dashboard";
import { pathPreview } from "@/lib/learning/preview";

const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export function DailyProgress({ id }: { id: string }) {
  return <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
    <ReadingCompletion id={id} />
    <p className="text-xs leading-5 text-[var(--text-secondary)]">This updates the same reading in My library and your plans.</p>
  </div>;
}

export function SuggestedReading({ tracks }: { tracks: Track[] }) {
  const { ready, state } = useReading();
  const { reading, track, finishedFocus, saved, done } = recommend(tracks, state);
  return <>
    <div role="status" className="leading-7">
      {!ready ? <p>Finding your next reading…</p> : !reading ?
        <p>You’ve explored all four paths. Revisit a favourite or choose a deeper course.</p> : <>
          <p className="text-sm font-bold text-[var(--teal)]">{track.label} · {done} of {track.sessions.length} complete</p>
          <h3 className="mt-2 text-xl font-bold text-[var(--cream)]">{reading.title}</h3>
          <p className="text-sm">{reading.passage}</p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            {finishedFocus ? "You’ve finished your focus. Try a reading from another path." : saved
              ? "You saved this reading in My library and haven’t completed it yet."
              : "The next unfinished reading in your library focus."}
          </p>
        </>}
    </div>
    {ready && reading && <Link href="/learn/path" prefetch={false}
      onNavigate={() => pathPreview.update({ focus: track.id, reading: reading.id })}
      className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)]">Open this reading →</Link>}
    <div className="mt-2 flex flex-wrap gap-x-5">
      <Link href="/learn/path" prefetch={false} className={link}>My learning path</Link>
      <Link href="/courses" prefetch={false} className={link}>Deeper Bible courses</Link>
    </div>
  </>;
}

export function WeeklyPractice({ guide }: { guide: WeeklyGuideData }) {
  const { ready, state } = useReading();
  const { next } = guideProgress(guide.slug, state.completed);
  return <>
    <p className="font-bold text-[var(--cream)]">{guide.title}</p>
    <p className="my-1 text-sm leading-6 text-[var(--text-secondary)]">
      {!ready ? "Read, pray and serve" : next ? guide.steps[next - 1].practice : "All three practices are complete. Take a moment to reflect."}
    </p>
    <Link href={`/learn/week?guide=${guide.slug}${ready && next ? "#practice-" + next : ""}`} className={link + " mr-5"} prefetch={false}>
      {ready && next ? "Continue with practice " + next : "Open weekly guide"} →
    </Link>
  </>;
}
