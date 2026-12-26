"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import type { SevenDayPlan as Plan } from "@/lib/learning/paths";
import { pathPreview } from "@/lib/learning/preview";
import { defaults, parsePreferences, planProgress, preferenceKey, readPace, settings, subscribeToPace, type Preferences } from "@/lib/learning/plan";
import { comparisonPath, passageKey } from "@/lib/study/pairs";

const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const button = "min-h-12 rounded-xl border border-white/25 px-4 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-60";
const primary = "inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)] disabled:opacity-60";
const field = "ga-control mt-1 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-3 text-base";
const heading = "ga-display mb-2 text-2xl leading-tight text-[var(--cream)]";

export function SevenDayPlan({ plans }: { plans: Plan[] }) {
  const { state, ready, busy, toggleCompleted, setFocus } = useReading();
  const preview = useSyncExternalStore(pathPreview.subscribe, pathPreview.read, () => null);
  const stored = parsePreferences(useSyncExternalStore(subscribeToPace, readPace, () => null));
  const [notice, setNotice] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const plan = plans.find(item => item.id === (preview?.focus ?? state.focus)) ?? plans[0];
  const prefs = preview?.prefs ?? stored ?? defaults;
  const guide = settings[prefs.setting];
  const { done, next, marks } = planProgress(plan.sessions.map(item => item.id), state.completed);
  const picked = plan.sessions.findIndex(item => item.id === preview?.reading);
  const index = picked >= 0 ? picked : next >= 0 ? next : 6;
  const day = plan.sessions[index];

  function openDay(target: number) {
    pathPreview.update({ focus: plan.id, reading: plan.sessions[target].id });
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: "start" });
    });
  }

  function adjust(change: Partial<Preferences>) {
    setNotice("");
    pathPreview.update({ prefs: { ...prefs, ...change } });
  }

  function remember() {
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(prefs));
      window.dispatchEvent(new Event(preferenceKey));
      setNotice("Time and company saved for plans and learning paths in this browser.");
    } catch {
      setNotice("This browser could not save your choices. You can still use them on this visit.");
    }
  }

  return <div className="mt-4 text-[var(--cream)]">
    <div className="grid items-start gap-3 @2xl:grid-cols-2">
      <label className="min-w-0 text-sm font-bold">Reading focus
        <select className={field} value={plan.id} onChange={event => {
          const focus = plans.find(item => item.id === event.target.value)?.id;
          pathPreview.update({ focus, reading: undefined });
        }}>
          {plans.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <details className="min-w-0 @2xl:mt-6">
        <summary className="min-h-12 cursor-pointer rounded-xl border border-white/20 px-3 py-3 text-sm font-bold text-[var(--teal)]">
          {prefs.minutes} minutes · {guide.label} · Change
        </summary>
        <div className="mt-3 grid gap-2 text-sm @lg:grid-cols-2">
          <label className="min-w-0">Time each day
            <select className={field} value={prefs.minutes} onChange={event => adjust({ minutes: Number(event.target.value) as Preferences["minutes"] })}>
              {[5, 10, 20].map(value => <option key={value} value={value}>{value} minutes</option>)}
            </select>
          </label>
          <label className="min-w-0">Who’s reading?
            <select className={field} value={prefs.setting} onChange={event => adjust({ setting: event.target.value as Preferences["setting"] })}>
              {Object.entries(settings).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">Anyone using this browser can see remembered choices.</p>
        <button type="button" className={link} onClick={remember}>Remember time and company</button>
        <p role="status" className="text-sm">{notice}</p>
      </details>
    </div>
    {ready && plan.id !== state.focus && <div className="my-2 flex flex-wrap items-center gap-x-4 text-sm">
      <span>Preview for this visit</span>
      <button type="button" className={link} disabled={busy} onClick={() => setFocus(plan.id)}>Use this focus in My library</button>
      <button type="button" className={link} onClick={() => pathPreview.clearReading()}>Use my library focus</button>
    </div>}
    {!ready ? <div className="mt-5"><ReadingStatus announce /></div> : <>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="font-bold">{plan.label}</h2>
        <p role="status" className="text-sm text-[var(--teal)]">{done} of 7 complete{done === 7 && " · Plan complete"}</p>
      </div>
      <ol aria-label="Choose a day" className="mt-2 grid grid-cols-4 gap-1.5 @md:grid-cols-7">
        {plan.sessions.map((item, i) => <li key={item.id}>
          <button type="button" aria-current={index === i ? "step" : undefined}
            aria-label={`Day ${i + 1}, ${item.title}${marks[i] ? ", complete" : ""}`}
            onClick={() => openDay(i)}
            className="min-h-12 w-full rounded-xl border border-white/15 py-2 text-sm font-bold hover:bg-white/10 aria-[current=step]:border-[var(--accent-hover)] aria-[current=step]:bg-[var(--accent-glow)] aria-[current=step]:text-[var(--accent-hover)]">
            Day {i + 1}{marks[i] && <span aria-hidden="true"> ✓</span>}
          </button>
        </li>)}
      </ol>
      <div key={day.id} className="mt-5 grid items-start gap-5 @3xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 @lg:p-6">
          <h3 ref={title} tabIndex={-1} className="ga-display scroll-mt-32 text-3xl leading-tight">
            <span className="mb-2 block font-sans text-xs font-bold tracking-wider text-[var(--accent-hover)] uppercase">Day {index + 1} of 7</span>
            {day.title}
          </h3>
          <p className="mt-3 font-semibold">{day.passage}</p>
          <p className="text-xs text-[var(--text-secondary)]">World English Bible</p>
          {day.note && <p className="mt-3 text-sm leading-6">{day.note}</p>}
          <p className="my-4 text-sm leading-6 text-[var(--teal)]">{guide.read}</p>
          {prefs.minutes === 5 && <blockquote className="ga-reading-copy mb-3 font-serif text-xl leading-8">{day.text}
            <footer className="mt-2 font-sans text-sm">{day.reference}</footer>
          </blockquote>}
          <details key={prefs.minutes} open={prefs.minutes !== 5}>
            <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold">Read {day.passage} in full</summary>
            {day.lines.map(line => <p key={line.number} className="ga-reading-copy mb-3 font-serif text-lg leading-8">
              <sup className="mr-2 font-sans text-xs font-bold text-[var(--teal)]">{line.number}</sup>{line.text}
            </p>)}
          </details>
          <Link className={link} prefetch={false} href={`/explore?passage=${passageKey(day.passage)}&verse=${passageKey(day.verse)}`}>Explore {day.passage} →</Link>
          <h4 className={heading + " mt-3"}>Pause and notice</h4>
          <p className="leading-7">{day.question}</p>
          {prefs.minutes >= 10 && <>
            <p className="my-3 leading-7 text-[var(--text-secondary)]">{day.reflection}</p>
            <p className="text-sm leading-6">{guide.recall}</p>
            <Link className={link} prefetch={false} href={`/learn/memorise?verse=${passageKey(day.verse)}&passage=${passageKey(day.passage)}`}>Practise {day.verse}</Link>
          </>}
          {prefs.minutes === 20 && <>
            <p className="mt-3 leading-7">{day.compare}</p>
            <Link className={link} prefetch={false} href={comparisonPath(day.passage, day.companion)}>Compare with {day.companion} →</Link>
          </>}
        </section>
        <div className="min-w-0 space-y-5 leading-7">
          <section>
            <h4 className={heading}>A prayer</h4>
            <p className="font-serif text-xl leading-8">{day.prayer}</p>
          </section>
          <section className="rounded-2xl bg-white/5 p-4 @lg:p-5">
            <h4 className={heading}>Put it into practice</h4>
            <p>{day.action}</p>
          </section>
          {(index === 6 || done === 7) && <section>
            <h4 className={heading}>Look back on your week</h4>
            <p>{plan.review}</p>
            <Link className={link} href="/learn/review">Open my spiritual growth review →</Link>
          </section>}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" className={marks[index] ? button : primary} disabled={busy} onClick={() => {
                pathPreview.update({ focus: plan.id, reading: day.id });
                toggleCompleted(day.id);
              }}>{marks[index] ? "Undo completion" : "Mark day complete"}</button>
              {next !== -1 && next !== index && <button type="button" className={marks[index] ? primary : button}
                onClick={() => openDay(next)}>Continue to day {next + 1} →</button>}
            </div>
            <p className="text-sm leading-6 text-[var(--text-secondary)]">Marking or undoing this reading also updates My library and other plans.</p>
            <ReadingStatus announce />
          </div>
        </div>
      </div>
      <nav aria-label="Return to your plan or review" className="mt-5 flex flex-wrap gap-x-5 border-t border-white/15 pt-2">
        <Link className={link} href="/today">My Day with God</Link>
        <Link className={link} href="/learn/review">Spiritual growth review</Link>
        <Link className={link} href="/learn/review?period=month">Monthly reflection</Link>
        <Link className={link} href="/learn?section=library">My library</Link>
      </nav>
    </>}
  </div>;
}
