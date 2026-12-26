"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import type { DiscipleshipPlan as Plan } from "@/lib/learning/paths";
import { shortQuestions, gentleAlternatives } from "@/lib/learning/short-questions";
import { pathPreview } from "@/lib/learning/preview";
import { defaults, lengthKey, parsePreferences, planLengths, planProgress, planReviewLink, planWindow,
  preferenceKey, readLength, readPace, settings, subscribeToPace, type Preferences, type parsePlanLink } from "@/lib/learning/plan";
import { comparisonPath, passageKey } from "@/lib/study/pairs";

const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const button = "min-h-12 rounded-xl border border-white/25 px-4 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-60";
const primary = "inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)] disabled:opacity-60";
const field = "ga-control mt-1 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-3 text-base";
const heading = "ga-display mb-2 text-2xl leading-tight text-[var(--cream)]";

export function ReadingPlan({ plans, linked, resume }: {
  plans: Plan[]; linked: Exclude<ReturnType<typeof parsePlanLink>, false>; resume: boolean;
}) {
  const { state, ready, busy, toggleCompleted, setFocus } = useReading();
  const preview = useSyncExternalStore(pathPreview.subscribe, pathPreview.read, () => null);
  const stored = parsePreferences(useSyncExternalStore(subscribeToPace, readPace, () => null));
  const savedLength = useSyncExternalStore(subscribeToPace, readLength, () => 7 as const);
  const [initial, setInitial] = useState(linked);
  const days = initial?.days ?? preview?.days ?? savedLength;
  const [notice, setNotice] = useState("");
  const [lengthNotice, setLengthNotice] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const plan = plans.find(item => item.id === (initial?.focus ?? preview?.focus ?? state.focus)) ?? plans[0];
  const prefs = preview?.prefs ?? stored ?? defaults;
  const guide = settings[prefs.setting];
  const sessions = plan.sessions.slice(0, days);
  const { done, next, marks } = planProgress(sessions.map(item => item.id), state.completed);
  const picked = initial ? (initial.day ?? 0) - 1 : sessions.findIndex(item => item.id === preview?.reading);
  const index = picked >= 0 ? picked : next >= 0 ? next : days - 1;
  const day = sessions[index];
  const { week, start, end, count } = planWindow(days, index);
  const finishedWeek = marks.slice(start, end).every(Boolean);
  const closing = start === 28;
  const review = closing ? "What would you like to carry into your next conversation? Which reading would you like to revisit?"
    : plans.find(item => item.id === day.focus)!.review;
  const alternative = gentleAlternatives[day.id];
  const pending = useRef(true);

  // The chosen day depends on the loaded reader. A browser fragment may
  // have been processed before the heading existed, especially in new tabs.
  useEffect(() => {
    if (!pending.current || (!resume && location.hash !== "#plan-day")) return;
    const stop = () => { pending.current = false; };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"];
    for (const event of events) window.addEventListener(event, stop, { passive: true });
    const frame = ready ? requestAnimationFrame(() => {
      if (!pending.current || !title.current) return;
      stop();
      title.current.focus({ preventScroll: true });
      title.current.scrollIntoView({ block: "start", behavior: "instant" });
    }) : undefined;
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      for (const event of events) window.removeEventListener(event, stop);
    };
  }, [ready, resume]);

  function choose(focus: Plan["id"], length: typeof days, reading?: string) {
    setInitial(null);
    if (location.search) window.history.replaceState(null, "", "/learn/plan");
    pathPreview.update({ focus, days: length, reading });
  }

  function openDay(target: number) {
    choose(plan.id, days, sessions[target].id);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: "start" });
    });
  }

  function rememberLength() {
    try {
      localStorage.setItem(lengthKey, String(days));
      window.dispatchEvent(new Event(preferenceKey));
      setLengthNotice(`This browser will use ${days} days on your next visit.`);
    } catch {
      setLengthNotice("This browser could not save the plan length. Your choice still works for this visit.");
    }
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
    <div className="grid items-start gap-3 @md:grid-cols-2 @3xl:grid-cols-[1.25fr_0.8fr_1.5fr]">
      <label className="min-w-0 text-sm font-bold">Reading focus
        <select className={field} value={plan.id} onChange={event => {
          const focus = plans.find(item => item.id === event.target.value)?.id;
          if (focus) choose(focus, days);
        }}>
          {plans.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm font-bold">Plan length
        <select className={field} value={days} onChange={event => {
          const length = planLengths.find(n => String(n) === event.target.value);
          if (length) choose(plan.id, length);
          setLengthNotice("");
        }}>
          {planLengths.map(n => <option key={n} value={n}>{n} days</option>)}
        </select>
      </label>
      <details className="min-w-0 @md:col-span-2 @3xl:col-span-1 @3xl:mt-6">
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
    {ready && (plan.id !== state.focus || days !== savedLength) && <div className="my-2 flex flex-wrap items-center gap-x-4 text-sm">
      <span>Preview for this visit</span>
      {plan.id !== state.focus && <button type="button" className={link} disabled={busy} onClick={() => setFocus(plan.id)}>Use this focus in My library</button>}
      {days !== savedLength && <button type="button" className={link} onClick={rememberLength}>Remember {days} days in this browser</button>}
      <button type="button" className={link} onClick={() => {
        setInitial(null);
        setLengthNotice("");
        if (location.search) window.history.replaceState(null, "", "/learn/plan");
        pathPreview.clearReading();
      }}>Return to my saved plan</button>
    </div>}
    <p role="status" className="text-sm text-[var(--teal)]">{lengthNotice}</p>
    {!ready ? <div className="mt-5"><ReadingStatus announce /></div> : <>
      <div id="plan-days" tabIndex={-1} className="mt-4 flex scroll-mt-32 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="font-bold">{plan.label}</h2>
        <p role="status" className="text-sm text-[var(--teal)]">{done} of {days} complete{done === days && " · Plan complete"}</p>
      </div>
      <div className="my-3 flex gap-1" aria-hidden="true">
        {marks.map((mark, i) => <span key={sessions[i].id}
          className={"h-1.5 flex-1 rounded-full " + (mark ? "bg-[var(--teal)]" : i === index ? "bg-[var(--accent-hover)]" : "bg-white/15")} />)}
      </div>
      {days > 7 && <label className="block min-w-0 text-sm font-semibold">Choose a week
        <select className={field} value={week} onChange={event => {
          const first = Number(event.target.value) * 7;
          const gap = marks.slice(first, first + 7).indexOf(false);
          openDay(first + Math.max(0, gap));
        }}>
          {Array.from({ length: count }, (_, n) => <option key={n} value={n}>
            {n === 4 ? "Days 29–30" : "Week " + (n + 1)} · {sessions[n * 7].theme}{marks.slice(n * 7, n * 7 + 7).every(Boolean) ? " ✓" : ""}
          </option>)}
        </select>
      </label>}
      <ol aria-label="Choose a day" className="mt-2 grid grid-cols-4 gap-1.5 @md:grid-cols-7">
        {sessions.map((item, i) => i >= start && i < end && <li key={item.id}>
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
          <h3 ref={title} id="plan-day" tabIndex={-1} className="ga-display scroll-mt-32 text-3xl leading-tight">
            <span className="mb-2 block font-sans text-xs font-bold tracking-wider text-[var(--accent-hover)] uppercase">Day {index + 1} of {days} · {day.theme}</span>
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
          <p className="leading-7">{prefs.minutes === 5 ? shortQuestions[day.id] : day.question}</p>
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
            {prefs.setting !== "solo" && <p className="mb-3 text-sm leading-6 text-[var(--teal)]">You can pray silently. No one needs to share anything personal.</p>}
            <p className="font-serif text-xl leading-8">{day.prayer}</p>
          </section>
          <section className="rounded-2xl bg-white/5 p-4 @lg:p-5">
            <h4 className={heading}>Put it into practice</h4>
            <p className="mb-2 text-sm text-[var(--teal)]">Optional · Try this, adapt it or spend a moment in silent prayer.</p>
            {alternative && <p className="mb-3 text-sm leading-6 text-[var(--cream)]">{alternative}</p>}
            <p>{day.action}</p>
          </section>
          <section>
            {(index === end - 1 || finishedWeek) && <>
              <h4 className={heading}>{closing ? "Carry it forward" : "Look back on your week"}</h4>
              {finishedWeek && <p className="mb-2 text-sm font-bold text-[var(--teal)]">{done === days
                ? "You’ve reached the end of this plan. Take time to notice what has stayed with you."
                : "This week’s readings are complete. Pause here or continue at your own pace."}</p>}
              <p>{review}</p>
            </>}
            <Link className={link} prefetch={false} href={planReviewLink(plan.id, days, index)}>
              {closing ? "Review days 29–30" : "Review week " + (week + 1)} · {day.theme} →
            </Link>
          </section>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-x-5">
              {index > 0 && <button type="button" className={link} onClick={() => openDay(index - 1)}>← Day {index}</button>}
              <a className={link} href="#plan-days">Choose a day ↑</a>
              {index + 1 < days && index + 1 !== next && <button type="button" className={link} onClick={() => openDay(index + 1)}>Day {index + 2} →</button>}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={marks[index] ? button : primary} disabled={busy} onClick={() => {
                choose(plan.id, days, day.id);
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
