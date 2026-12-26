"use client";

import Link from "next/link";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { Day, practiceLink, useReviews } from "@/components/memory/Reviews";
import { journeyOverview } from "@/lib/learning/milestones";
import type { Track } from "@/lib/learning/dashboard";
import { pathPreview } from "@/lib/learning/preview";
import { passageKey } from "@/lib/study/pairs";

const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const heading = "ga-display text-2xl text-[var(--cream)] @xl:text-3xl";
const hint = "mt-2 text-sm leading-6 text-[var(--text-secondary)]";

function ReadingList({ title, items, empty }: { title: string; items: Track["sessions"]; empty: string }) {
  return <details className="border-t border-white/10 py-2">
    <summary className="min-h-12 cursor-pointer py-3 font-bold text-[var(--cream)]">{title} · {items.length}</summary>
    {items.length ? <ul className="mb-3 divide-y divide-white/10">
      {items.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 py-2">
        <Link prefetch={false} href={`/learn?section=plans&plan=follow-jesus&day=${item.day}`}
          className="flex min-h-11 flex-col justify-center hover:underline">
          <strong>{item.title}</strong><span className="text-sm text-[var(--text-secondary)]">{item.passage} · Follow Jesus, day {item.day}</span>
        </Link>
        <Link prefetch={false} className={link} href={`/explore?passage=${passageKey(item.passage)}#understanding`}>Study {item.passage} →</Link>
      </li>)}
    </ul> : <p className={hint + " mb-3"}>{empty}</p>}
  </details>;
}

export function Journey({ tracks, readings }: { tracks: Track[]; readings: Track["sessions"] }) {
  const { state, ready, busy, setFocus } = useReading();
  const { paths, finished, saved, milestones } = journeyOverview(tracks, readings, state);
  return <section aria-labelledby="focus">
    <h2 className={heading} id="focus">My reading focus</h2>
    <p className={hint}>Choose what to explore next. This updates My library and My Day. Each mark below represents one reading.</p>
    <div className="my-4 grid gap-2 @lg:grid-cols-2" role="group" aria-label="Change my reading focus">
      {paths.map(path => <button key={path.id} type="button" disabled={!ready || busy} aria-pressed={ready && state.focus === path.id}
        onClick={() => {
          if (state.focus !== path.id) { pathPreview.reset(); setFocus(path.id); }
        }}
        className="rounded-2xl border border-white/15 p-4 text-left hover:border-[var(--teal)] aria-pressed:border-[var(--teal)] aria-pressed:bg-[var(--teal-glow)]">
        <span className="block font-bold text-[var(--cream)]">{path.label}</span>
        <span className="my-2 flex gap-1.5" aria-hidden="true">
          {path.sessions.map((session, i) => <span key={session.id} className={"h-1.5 flex-1 rounded-full " + (ready && path.marks[i] ? "bg-[var(--teal)]" : "bg-white/20")} />)}
        </span>
        <span className="text-sm text-[var(--teal)]">{ready ? <>{path.count} of {path.sessions.length} complete{state.focus === path.id && " · In focus"}</> : "Six readings"}</span>
      </button>)}
    </div>
    <ReadingStatus announce />
    <h2 className={heading + " mt-7"}>My readings</h2>
    <p className={hint + " mb-3"}>These lists bring together your marks from the daily devotional, plans and learning paths.</p>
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
  </section>;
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
