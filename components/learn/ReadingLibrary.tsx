"use client";

import { NextActivity, WeekLibrary } from "@/components/learn/WeekProgress";
import { SavedPosts } from "@/components/posts/Bookmarks";
import type { ReturnPaths } from "@/lib/learn/return";
import type { AchievementCatalogue } from "@/lib/learn/achievement-catalogue";
import { AchievementSummary, StudyLibrary } from "@/components/learn/Achievements";
import { OutreachLibrary } from "@/components/community/OutreachLibrary";
import Link from "next/link";
import { ResumeCourse } from "@/components/courses/ResumeCourse";
import { JourneyLibrary } from "@/components/learn/JourneyLibrary";
import { SavedEvents } from "@/components/community/GroupPreferences";
import { useState } from "react";
import { LibraryPractice } from "@/components/learn/PracticeControls";
import type { PracticePath } from "@/lib/learn/practice-progress";
import { LearnUnavailable } from "@/components/learn/LearnUnavailable";
import { ReadingProgress, ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { readingFocuses } from "@/lib/learn/guidance";
import { recommendations, type ReadingItem } from "@/lib/learn/library";
import { PlanLinks } from "@/components/learning/PlanLinks";
import { planChoices } from "@/lib/learning/dashboard";
import { pathPreview } from "@/lib/learning/preview";

type ReadingPath = { title: string; ids: string[]; unit: "day" | "chapter"; plan?: string };
type LibraryProps = { returnPaths: ReturnPaths; catalogueData: AchievementCatalogue; items: ReadingItem[]; paths: ReadingPath[]; edited: string[]; lessonsUnavailable: boolean; challenges: PracticePath[]; quizzes: { title: string; slug: string }[] };

const heading = "ga-display text-2xl text-[var(--cream)]";
const link = "text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const note = "text-sm leading-6 text-[var(--text-secondary)]";

function PathRow({ path, catalogue }: { path: ReadingPath; catalogue: Map<string, ReadingItem> }) {
  const { state } = useReading();
  const { title, ids, unit, plan } = path;
  const next = ids.findIndex(id => !state.completed.includes(id));
  const index = Math.max(0, next);
  const item = catalogue.get(ids[index]);
  if (!item) return null;
  const href = plan ? { pathname: "/learn", query: { section: "plans", plan, day: index + 1 } } : item.href;
  return (
    <li className="py-4 last:pb-0">
      <Link prefetch={false} href={href} className="group flex min-h-11 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pb-2">
        <h3 className="font-bold group-hover:text-[var(--cream)]">{title}</h3>
        <span className={link}>
          {next < 0 ? "Read again" : `${ids.some(id => state.completed.includes(id)) ? "Resume" : "Start"} at ${unit} ${index + 1}`}
          <span aria-hidden="true"> →</span>
        </span>
      </Link>
      <ReadingProgress ids={ids} unit={unit} label={title} />
    </li>
  );
}

function ReadingList({ ids, catalogue, kind, lessonsUnavailable, plans }: {
  ids: string[]; catalogue: Map<string, ReadingItem>; kind: "saved" | "completed" | "suggested"; lessonsUnavailable?: boolean;
  plans: PracticePath[];
}) {
  const { busy, toggleSaved, toggleCompleted } = useReading();
  return (
    <ul className="divide-y divide-white/10">
      {ids.map(id => {
        const item = catalogue.get(id);
        if (lessonsUnavailable && id.startsWith("lesson:")) {
          return <li key={id} className={`${note} py-3`}>Chapter temporarily unavailable</li>;
        }
        const title = item?.title ?? "Reading no longer available";
        const choices = item ? planChoices(id, plans) : [];
        return (
          <li key={id} className="flex items-center justify-between gap-3 py-2">
            {item && choices.length > 1 ? (
              <div className="min-w-0 flex-1 py-1 [overflow-wrap:anywhere]">
                <span className="block text-xs leading-5 text-[var(--teal)]">{item.passage}</span>
                <span className="font-semibold">{title}</span>
                <PlanLinks title={title} plans={choices} />
              </div>
            ) : item ? (
              <Link prefetch={false} href={item.href} className="group min-w-0 flex-1 py-1 [overflow-wrap:anywhere]">
                <span className="block text-xs leading-5 text-[var(--teal)]">{item.passage}</span>
                <span className="font-semibold group-hover:text-[var(--accent-hover)]">{title}</span>
              </Link>
            ) : <span className={note}>{title}</span>}
            {kind !== "suggested" && (
              <button
                type="button" disabled={busy}
                onClick={() => kind === "saved" ? toggleSaved(id) : toggleCompleted(id)}
                className={`${link} min-h-11 shrink-0`}
              >
                {kind === "saved" ? "Remove" : "Undo"}
                <span className="sr-only">{kind === "saved" ? ` ${title} from saved readings` : ` completion of ${title}`}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ClearLibrary() {
  const { busy, scope, reset } = useReading();
  const [confirm, setConfirm] = useState(false);
  return confirm ? (
    <div className="rounded-xl border border-[var(--coral)]/40 p-4">
      <p className={note}>Clear saved readings, weekly guides, community bookmarks, events and outreach actions, library progress, achievements and reading preferences {scope === "account" ? "from your account on every device" : scope === "session" ? "for this visit" : "from this browser"}? This cannot be undone. Your journal, group memberships, saved verses, course marks and local path settings are unchanged.</p>
      <div className="mt-2 flex gap-5">
        <button type="button" className={`${link} min-h-11`} onClick={() => setConfirm(false)}>Cancel</button>
        <button type="button" className="min-h-11 text-sm font-bold text-[var(--coral)]" disabled={busy} onClick={() => { setConfirm(false); reset(); }}>Yes, clear library</button>
      </div>
    </div>
  ) : (
    <button type="button" className="min-h-11 text-sm text-[var(--text-secondary)] underline underline-offset-4 hover:text-white" disabled={busy} onClick={() => setConfirm(true)}>
      Clear library
    </button>
  );
}

export function ReadingLibrary({ returnPaths, catalogueData, items, paths, edited, lessonsUnavailable, challenges, quizzes }: LibraryProps) {
  const { state, scope, ready, busy, setFocus, setLargeText } = useReading();
  const { focus, largeText } = state;
  const saved = state.saved.filter(id => id.startsWith("lesson:") || id.startsWith("devotion:"));
  const completed = state.completed.filter(id => id.startsWith("devotion:") || id.startsWith("lesson:"));
  const catalogue = new Map(items.map(item => [item.id, item]));
  const selected = readingFocuses.find(option => option.id === focus)!;
  const suggested = recommendations(items.filter(item => !edited.includes(item.id)), selected.suggestions, completed);

  return (
    <section>
      <h1 className="ga-display text-4xl text-[var(--cream)] @lg:text-5xl">My library</h1>
      <p className="mt-2 max-w-2xl leading-7 text-[var(--text-secondary)]">Continue a weekly guide, revisit a saved post or choose a reading focus.</p>
      <nav aria-label="Daily and weekly practice" className="flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4">
        <Link prefetch={false} href="/today">My Day with God</Link>
        <Link prefetch={false} href="/learn/journey">My discipleship journey</Link>
        <Link prefetch={false} href="/learn/review">Spiritual growth review</Link>
        <Link prefetch={false} href="/learn/reflections">Weekly reflections</Link>
      </nav>
      <div className="mt-3 max-w-3xl">
        {lessonsUnavailable && <LearnUnavailable message="We couldn’t load the Good News lessons. You can still open the reading plans." />}
        <ReadingStatus announce errorsOnly={ready} />
        {ready && <p className={note}>
          {scope === "account" ? "Your library syncs across devices on this account. It stays off your public profile." :
            scope === "session" ? "Browser storage is unavailable. Changes last only while you stay in this section." :
            <>
              Guest choices stay in this browser. Anyone using it while signed out can see them.
              <Link className={`${link} mt-2 flex min-h-11 w-fit items-center gap-2 rounded-lg border border-[var(--accent)]/35 px-3 py-2 hover:bg-[var(--accent-glow)]`} href="/login?next=%2Flearn%3Fsection%3Dlibrary">
                Sign in for a private account library <span aria-hidden="true">→</span>
              </Link>
            </>}
        </p>}
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
        <Link href="/learn/path" prefetch={false} className={link}>My learning path</Link> uses your reading focus and completion marks.{" "}
        <Link href="/learn/memorise" prefetch={false} className={link}>Review saved verses</Link> in this browser.
      </p>
      <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
        <Link href="/courses" prefetch={false} className={link}>Browse all Bible courses</Link> or review a lesson. Course marks are kept separately in this browser.
      </p>
      <ResumeCourse />
      {ready && <div className="mt-4 overflow-hidden rounded-xl bg-[var(--teal-glow)]"><NextActivity paths={returnPaths} /></div>}
      {ready && <AchievementSummary catalogue={catalogueData} />}
      {ready && <div className="mt-6 grid items-start gap-7 @4xl:grid-cols-[1.25fr_1fr] @5xl:gap-10">
        <div className="min-w-0 space-y-7">
          <WeekLibrary guides={returnPaths.weeks} />
          <section className="ga-surface rounded-2xl p-5 @lg:p-6">
            <h2 className={heading}>Reading progress</h2>
            <p className={`${note} mt-2`}>Mark a reading complete once. It counts everywhere it appears, including both plans and the daily devotional.</p>
            <ul className="divide-y divide-white/10">
              {paths.map(path => <PathRow key={path.title} path={path} catalogue={catalogue} />)}
            </ul>
          </section>
          <section>
            <h2 className={heading}>Saved readings <span className="ml-1 font-sans text-sm font-medium text-[var(--teal)]">({saved.length})</span></h2>
            {saved.length ? <ReadingList kind="saved" ids={saved} catalogue={catalogue} plans={returnPaths.plans} lessonsUnavailable={lessonsUnavailable} /> :
              <p className={`${note} mt-2`}>Choose Save on a <Link className={link} href="/learn">Gospel lesson</Link> or <Link className={link} href="/learn?section=daily">daily devotional</Link> to keep it here.</p>}
          </section>
          <SavedPosts />
          <JourneyLibrary />
          <StudyLibrary catalogue={catalogueData} />
          <OutreachLibrary />
          <SavedEvents />
          <LibraryPractice challenges={challenges} quizzes={quizzes} />
          {completed.length > 0 && (
            <details className="border-t border-white/10 pt-2">
              <summary className="cursor-pointer py-3 font-semibold text-[var(--cream)]">Completed readings ({completed.length})</summary>
              <ReadingList kind="completed" ids={completed} catalogue={catalogue} plans={returnPaths.plans} lessonsUnavailable={lessonsUnavailable} />
            </details>
          )}
        </div>
        <div className="min-w-0 space-y-5">
          <div className="rounded-2xl border border-[var(--accent)]/25 bg-gradient-to-br from-[var(--accent)]/10 to-transparent p-5 @lg:p-6">
            <fieldset>
              <legend className={heading}>Reading focus</legend>
              <div className="mt-4 grid gap-2 @min-[25rem]:grid-cols-2">
                {readingFocuses.map(option => (
                  <label key={option.id} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold hover:border-[var(--accent)]/60 has-checked:border-[var(--accent)] has-checked:bg-[var(--accent-glow)] has-checked:text-[var(--cream)]">
                    <input type="radio" name="focus" value={option.id} checked={focus === option.id} aria-disabled={busy} onChange={() => {
                      if (busy) return;
                      pathPreview.clearReading();
                      setFocus(option.id);
                    }} className="size-4 shrink-0 accent-[var(--accent-hover)]" />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <p className={`${note} mt-4`} aria-live="polite">{selected.description}</p>
            <h2 className="mt-5 border-t border-white/15 pt-5 text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase">Suggested next</h2>
            {suggested.length ? <ReadingList kind="suggested" ids={suggested.map(item => item.id)} catalogue={catalogue} plans={returnPaths.plans} /> :
              <p className={`${note} mt-3`}>{lessonsUnavailable ? "No more devotions for this focus." : "You’re up to date for this focus."} Choose another or revisit your <Link href="/learn?section=plans" className={link}>reading plans</Link>.</p>}
          </div>
          <div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" className="size-5 accent-[var(--accent-hover)]" checked={largeText} disabled={busy} onChange={event => setLargeText(event.target.checked)} />
              Larger text for readings
            </label>
            <p className={note}>Use larger type for Scripture, reflections and prayers.</p>
          </div>
          {(state.saved.length > 0 || state.completed.length > 0 || largeText || focus !== "explore") && <ClearLibrary />}
        </div>
      </div>}
    </section>
  );
}
