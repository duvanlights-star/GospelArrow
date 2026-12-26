"use client";

import Link from "next/link";
import type { Route } from "next";
import { useReading } from "@/components/learn/ReadingProvider";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { guideLink, guideProgress, resumeActivity, type ReturnPaths, type WeekLink } from "@/lib/learn/return";

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] hover:underline underline-offset-4";
const control = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-3 py-2 text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-70";
const note = "text-sm leading-6 text-[var(--text-secondary)]";

function Steps({ done }: { done: boolean[] }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-1">
      {done.map((value, i) => <span key={i} className={"h-1.5 w-6 rounded-full " + (value ? "bg-[var(--teal)]" : "bg-white/20")} />)}
    </span>
  );
}

export function WeekStep({ slug, step }: { slug: string; step: number }) {
  const { state, ready, busy, toggleCompleted, error } = useReading();
  const id = "week:" + slug + ":" + step;
  const done = state.completed.includes(id);
  return (
    <>
      <button type="button" className={control} disabled={!ready || busy} aria-pressed={done} onClick={() => toggleCompleted(id)}>
        {done ? <><span aria-hidden="true">✓</span> Practice {step} done · Undo</> : <>Mark practice {step} complete</>}
      </button>
      {error && <span className="w-full text-sm text-[var(--coral)]">{error}</span>}
    </>
  );
}

export function WeekProgress({ slug }: { slug: string }) {
  const { ready, scope, state, toggleSaved, busy } = useReading();
  const { count, next, values } = guideProgress(slug, state.completed);
  const id = "guide:" + slug;
  const saved = state.saved.includes(id);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <button type="button" className={control} aria-pressed={saved} disabled={!ready || busy} onClick={() => toggleSaved(id)}>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill={saved ? "currentColor" : "none"} className="size-4">
            <path d="M4.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 15.5 4v13.5L10 14l-5.5 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          {saved ? "Guide saved · Remove" : "Save guide"}
        </button>
        <span role="status" className="flex min-h-11 items-center gap-2 text-sm font-medium">
          <Steps done={values} />
          {ready ? count === 3 ? "All three practices complete" : count + " of 3 complete" : "Three practices"}
        </span>
        {ready && next > 0 && count > 0 && <a className={link} href={"#practice-" + next}>Resume practice {next} ↓</a>}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3">
        <ReadingStatus announce errorsOnly={ready} />
        {ready && <span className="text-xs leading-5 text-[var(--text-secondary)]">
          {scope === "guest" ? "Guest progress is visible to others using this browser while signed out." :
            scope === "session" ? "Storage unavailable. Progress lasts until you leave Learn." : "Only you see your account progress."}
        </span>}
        {ready && scope === "guest" && <Link className={link} href={{ pathname: "/login", query: { next: guideLink(slug) } }}>Sign in to sync</Link>}
      </div>
    </div>
  );
}

export function GuideIndex({ guides, selected, current }: { guides: WeekLink[]; selected: string; current: string }) {
  const { ready, state } = useReading();
  return (
    <div className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {guides.map(guide => {
        const { count, values } = guideProgress(guide.slug, state.completed);
        return <Link key={guide.slug} href={guideLink(guide.slug) as Route} prefetch={false}
          aria-current={guide.slug === selected ? "page" : undefined}
          className="group flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.025] p-4 hover:border-[var(--teal)] aria-[current=page]:border-[var(--accent)]/60 aria-[current=page]:bg-[var(--accent-glow)]">
          <span className="text-xs font-bold text-[var(--teal)]">{guide.passage}
            {current === guide.slug && <span className="ml-2 text-[var(--accent-hover)]">· This week</span>}
          </span>
          <strong className="mb-auto text-balance group-hover:text-[var(--cream)]">{guide.title}</strong>
          <span className="flex flex-wrap items-center gap-2 text-xs leading-5 text-[var(--text-secondary)]">
            <Steps done={values} />{ready ? count === 3 ? "Complete" : count + " of 3" : "Three practices"}
            {ready && state.saved.includes("guide:" + guide.slug) && <span>· Saved</span>}
          </span>
        </Link>;
      })}
    </div>
  );
}

export function WeekLibrary({ guides }: { guides: WeekLink[] }) {
  const { state, busy, toggleSaved } = useReading();
  const active = guides.filter(item => state.saved.includes("guide:" + item.slug) || guideProgress(item.slug, state.completed).count);
  return (
    <section>
      <h2 className="ga-display text-2xl text-[var(--cream)]">Weekly guides</h2>
      {active.length ? <ul className="divide-y divide-white/10">
        {active.map(guide => {
          const id = "guide:" + guide.slug;
          const { count, next, values } = guideProgress(guide.slug, state.completed);
          return <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 py-2">
            <Link prefetch={false} href={guideLink(guide.slug, count ? next : 0) as Route} className="group min-w-[min(100%,13rem)] flex-1 py-1">
              <strong className="block group-hover:text-[var(--accent-hover)]">{guide.title}</strong>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-sm leading-6 text-[var(--text-secondary)]">
                <Steps done={values} />{!count ? "Start guide" : next ? "Resume practice " + next : "Complete · Revisit"} →
              </span>
            </Link>
            {state.saved.includes(id) && <button type="button" disabled={busy} className={link} onClick={() => toggleSaved(id)}>
              Unsave<span className="sr-only"> {guide.title}</span>
            </button>}
          </li>;
        })}
      </ul> : <p className={note + " mt-2"}>Save a guide or complete one of its practices to pick it up here.</p>}
      <Link href="/learn/week" className={link} prefetch={false}>This week’s guide →</Link>
    </section>
  );
}

export function NextActivity({ paths }: { paths: ReturnPaths }) {
  const { state, ready, error } = useReading();
  if (!ready && error) return <div className="px-5 py-3"><ReadingStatus announce /></div>;
  const activity = ready && resumeActivity(paths, state);
  if (!activity) return null;
  if ("plans" in activity) return (
    <nav aria-label="Choose your next reading" className="border-t border-white/10 bg-black/10 px-4 py-4 @lg:px-6">
      <p className="font-bold text-[var(--cream)]">Choose your next reading</p>
      <p className={note + " mt-1"}>Daily readings and plans share progress. Each plan opens at its first unfinished day.</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
        {activity.plans.map(plan => (
          <Link key={plan.href} href={plan.href as Route} prefetch={false}
            className="inline-flex min-h-11 flex-wrap items-center gap-x-2 rounded-xl border border-[var(--teal)]/40 px-3 py-2 text-sm font-bold text-[var(--teal)] hover:border-current">
            {plan.title} <span className="font-medium text-[var(--cream)]">{plan.detail} →</span>
          </Link>
        ))}
        <Link href="/learn?section=daily" className={link} prefetch={false}>Today’s devotional →</Link>
      </div>
    </nav>
  );
  return (
    <Link href={activity.href as Route} prefetch={false} className="group flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 bg-black/10 px-5 py-3 hover:bg-white/5 @lg:px-6">
      <span className="flex items-center gap-2 text-sm font-bold text-[var(--teal)]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-5" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l4 2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Pick up where you left off
      </span>
      <span className="text-sm font-bold text-[var(--cream)]">{activity.title}</span>
      <span className="ml-auto text-sm text-[var(--accent-hover)] group-hover:underline">{activity.detail} →</span>
    </Link>
  );
}
