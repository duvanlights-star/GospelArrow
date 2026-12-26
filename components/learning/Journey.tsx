"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { Day, practiceLink, useReviews } from "@/components/memory/Reviews";
import { SuggestedReading } from "@/components/learning/DailyPractice";
import { PlanLinks } from "@/components/learning/PlanLinks";
import { journeyOverview } from "@/lib/learning/milestones";
import type { PlanReading, Track } from "@/lib/learning/dashboard";
import { pathPreview } from "@/lib/learning/preview";
import { passageKey } from "@/lib/study/pairs";

const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const heading = "ga-display text-2xl text-[var(--cream)] @xl:text-3xl";
const hint = "mt-2 text-sm leading-6 text-[var(--text-secondary)]";

function ReadingList({ title, items, empty }: { title: string; items: PlanReading[]; empty: string }) {
  return <details className="border-t border-white/10 py-2">
    <summary className="min-h-12 cursor-pointer py-3 font-bold text-[var(--cream)]">{title} · {items.length}</summary>
    {items.length ? <ul className="mb-3 divide-y divide-white/10">
      {items.map(item => <li key={item.id} className="py-2">
        <strong>{item.title}</strong>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
          <PlanLinks title={item.title} plans={item.plans} />
          <Link prefetch={false} className={link} href={`/explore?passage=${passageKey(item.passage)}#understanding`}>Study {item.passage} →</Link>
        </div>
      </li>)}
    </ul> : <p className={hint + " mb-3"}>{empty}</p>}
  </details>;
}

export function Journey({ tracks, readings, outside, children, recommendation }: {
  tracks: Track[]; readings: PlanReading[]; outside: PlanReading[]; children?: ReactNode;
  recommendation?: ReactNode;
}) {
  const { state, ready, busy, setFocus } = useReading();
  const { paths, finished, saved, milestones } = journeyOverview(tracks, readings, state);
  return <div className="min-w-0">
    <section aria-labelledby="focus">
      <h2 className={heading} id="focus">My reading focus</h2>
      <fieldset aria-labelledby="focus" aria-describedby="focus-help" className="my-2 grid min-w-0 grid-cols-2 gap-2 @md:my-3">
        {paths.map(path => <label key={path.id}
          className="flex min-h-11 min-w-0 cursor-pointer flex-col justify-center rounded-xl border border-white/15 p-2 hover:border-[var(--teal)] has-checked:border-[var(--teal)] has-checked:bg-[var(--teal-glow)] @md:justify-between @lg:p-4">
          <span className="flex items-start gap-2 text-sm leading-5 font-bold text-[var(--cream)] @lg:text-base">
            <input type="radio" name="journey-focus" value={path.id} checked={ready && state.focus === path.id}
              disabled={!ready} aria-disabled={!ready || busy} className="mt-0.5 size-4 shrink-0 accent-[var(--teal)]"
              onChange={() => {
                if (!ready || busy) return;
                pathPreview.clearReading();
                setFocus(path.id);
              }} />
            {path.label}
          </span>
          <span className="sr-only @md:not-sr-only">
            <span className="mt-2 mb-1 flex gap-1" aria-hidden="true">
              {path.sessions.map((session, i) => <span key={session.id} className={"h-1 flex-1 rounded-full " + (ready && path.marks[i] ? "bg-[var(--teal)]" : "bg-white/20")} />)}
            </span>
            <span className="block text-xs leading-5 text-[var(--teal)]">{ready ? "Learning path · " + path.count + " of " + path.sessions.length + " complete" : "Six readings"}</span>
          </span>
        </label>)}
      </fieldset>
      <div className="rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-3 @lg:p-5">
        <h2 className={heading + " sr-only @md:not-sr-only @md:mb-2"}>Your next reading</h2>
        {recommendation ?? <SuggestedReading tracks={tracks} outside={outside} />}
        {ready && <ReadingStatus announce />}
        {children}
      </div>
      <p className="mt-2 text-sm leading-5 text-[var(--text-secondary)]" id="focus-help">Your choice also updates My Day and My library.</p>
    </section>
    <section aria-labelledby="my-readings">
      <h2 className={heading + " mt-7"} id="my-readings">My readings</h2>
      <p className={hint + " mb-3"}>Your progress follows the reading across plans. When a reading appears in both, choose either plan.</p>
      {ready && <>
        <ReadingList title="Saved for later" items={saved} empty="Use Save on a devotional to keep it here until you finish it." />
        <ReadingList title="Completed devotionals" items={finished} empty="Read at your own pace. Choose Mark complete on a reading when you’re ready." />
        <details className="border-y border-white/10 py-2">
          <summary className="min-h-12 cursor-pointer py-3 font-bold text-[var(--cream)]">Milestones to reflect on</summary>
          <p className={hint}>A quiet record of things you chose to mark. There’s no score or time limit.</p>
          <ul className="my-3 list-disc space-y-3 pl-5 leading-7 marker:text-[var(--teal)]">
            {(milestones.length ? milestones : ["Start anywhere. Which story or question would you like to spend time with?"]).map(item => <li key={item}>{item}</li>)}
          </ul>
          <Link href="/learn/review" className={link}>Reflect on your growth →</Link>
        </details>
      </>}
      <Link href="/learn?section=library" className={link + " mt-2"}>Open My library →</Link>
    </section>
  </div>;
}

export function JourneyVerses({ references }: { references: string[] }) {
  const { catalogue, ordered, today, state } = useReviews(references);
  return <section>
    <h2 className={heading}>My memory verses</h2>
    <p className={hint}>{state?.temporary ? "These reviews are temporary in this tab." : "Anyone using this browser can see saved verses."}</p>
    {state && (ordered.length ? <ol className="mt-2 max-h-60 divide-y divide-white/10 overflow-y-auto p-1">
      {ordered.map(item => <li key={item.id}>
        <Link prefetch={false} href={practiceLink(item.id)} className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 py-1 text-sm hover:underline">
          <strong className="text-[var(--teal)]">{catalogue.get(item.id)}</strong>
          {item.due <= today ? <span className="text-[var(--accent-hover)]">Practise now →</span> : <Day day={item.due} />}
        </Link>
      </li>)}
    </ol> : <p className={hint}>Save a verse you’d like to remember and choose when to revisit it.</p>)}
    <Link href="/learn/memorise" className={link}>Choose a verse →</Link>
  </section>;
}
