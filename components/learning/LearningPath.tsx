"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { recommend } from "@/lib/learning/dashboard";
import { pathPreview } from "@/lib/learning/preview";
import { type Path } from "@/lib/learning/paths";
import { defaults, parsePreferences, planText, preferenceKey, progress, readPace, settings, subscribeToPace, type Preferences } from "@/lib/learning/plan";
import { comparisonPath, passageKey } from "@/lib/study/pairs";

const field = "ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-3 text-base";
const link = "inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const action = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)] disabled:opacity-60";
const secondary = "min-h-11 rounded-xl border border-white/20 px-3 text-sm font-semibold text-[var(--cream)] hover:bg-white/5 disabled:opacity-60";

export function LearningPath({ paths, continueReading = false }: { paths: Path[]; continueReading?: boolean }) {
  const { state, ready, busy, setFocus } = useReading();
  const raw = useSyncExternalStore(subscribeToPace, readPace, () => null);
  const stored = parsePreferences(raw);
  const [notice, setNotice] = useState("");
  const preview = useSyncExternalStore(pathPreview.subscribe, pathPreview.read, () => null);
  // Reloads and new tabs don't inherit the dashboard's in-memory selection.
  // A generic link can recover it from the current reader's own library.
  const [libraryChosen, setLibraryChosen] = useState(false);
  const resume = continueReading && !libraryChosen && !preview?.focus;
  const suggested = resume && ready ? recommend(paths, state) : null;
  const focus = preview?.focus ?? suggested?.track.id ?? state.focus;
  const path = paths.find(item => item.id === focus) ?? paths[0];
  const prefs = preview?.prefs ?? stored ?? defaults;
  const remembered = stored?.minutes === prefs.minutes && stored.setting === prefs.setting;
  const destination = useRef<HTMLElement>(null);
  const pending = useRef(continueReading);

  // Keep the fragment target mounted while the account library resolves.
  // Let a reader who has already moved elsewhere keep their position.
  useEffect(() => {
    if (!pending.current || location.hash !== "#path-name") return;
    const cancel = () => { pending.current = false; };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"];
    for (const event of events) window.addEventListener(event, cancel, { passive: true });
    const frame = ready ? requestAnimationFrame(() => {
      if (!pending.current || location.hash !== "#path-name") return;
      pending.current = false;
      destination.current?.focus({ preventScroll: true });
      destination.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }) : undefined;
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      for (const event of events) window.removeEventListener(event, cancel);
    };
  }, [ready]);

  function remember(clear: boolean) {
    try {
      if (clear) window.localStorage.removeItem(preferenceKey);
      else window.localStorage.setItem(preferenceKey, JSON.stringify(prefs));
      pathPreview.update({ prefs: undefined });
      window.dispatchEvent(new Event(preferenceKey));
      setNotice(clear ? "Time and company reset." : "Time and company saved in this browser.");
    } catch {
      setNotice("Browser storage is unavailable. Your choices still work on this page.");
    }
  }

  return <>
    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 @lg:p-5">
      <div className="grid gap-3 text-sm font-bold @2xl:grid-cols-[1.3fr_1fr_1fr]">
        <label className="min-w-0">Reading focus
          <select className={field} value={path.id} onChange={event => {
            const focus = paths.find(item => item.id === event.target.value)?.id;
            pathPreview.update({ focus, reading: undefined });
          }}>
            {paths.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label className="min-w-0">Time per reading
          <select className={field} value={prefs.minutes} onChange={event => {
            pathPreview.update({ prefs: { ...prefs, minutes: Number(event.target.value) as Preferences["minutes"] } });
            setNotice("");
          }}>
            {[5, 10, 20].map(value => <option key={value} value={value}>{value} minutes</option>)}
          </select>
        </label>
        <label className="min-w-0">Who’s reading?
          <select className={field} value={prefs.setting} onChange={event => {
            pathPreview.update({ prefs: { ...prefs, setting: event.target.value as Preferences["setting"] } });
            setNotice("");
          }}>
            {Object.entries(settings).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[var(--text-secondary)]">
        {path.id !== state.focus
          ? <button className={secondary} disabled={!ready || busy} onClick={() => setFocus(path.id)}>Use this focus in My library</button>
          : <Link className={link} href="/learn?section=library">My library</Link>}
        {!remembered && <button className={link} onClick={() => remember(false)}>Remember time and company in this browser</button>}
        {stored && <button className={link} onClick={() => remember(true)}>Reset time and company</button>}
        {(preview || (suggested && focus !== state.focus)) && <button className={link} disabled={busy} onClick={() => {
          setLibraryChosen(true);
          pathPreview.reset();
          setNotice("Returned to your library choices.");
        }}>Return to my library choices</button>}
        <span role="status">{notice}</span>
      </div>
      <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">Your preview follows you between study tools until you reload. Anyone using this browser can see remembered time and company.</p>
      <div className="mt-1">
        {(!resume || ready) && <ReadingStatus errorsOnly />}
      </div>
    </div>
    <section ref={destination} id="path-name" tabIndex={-1} className="mt-6 scroll-mt-32"
      aria-labelledby={resume && !ready ? undefined : "path-title"}>
      {resume && !ready ? <div className="min-h-[65vh]">
        <ReadingStatus announce />
        <Link href="/learn/path" className={link}>Browse the learning paths</Link>
      </div> : <Sessions key={path.id} path={path} prefs={prefs} picked={preview?.reading ?? suggested?.reading?.id} />}
    </section>
    <nav aria-label="Practise together" className="mt-5 flex flex-wrap gap-x-6 text-sm">
      <Link prefetch={false} href="/today" className={link}>My Day with God</Link>
      <Link prefetch={false} href="/learn/journey" className={link}>My discipleship journey</Link>
      <Link prefetch={false} href={{ pathname: "/learn/plan" }} className={link}>My discipleship plan</Link>
      <Link prefetch={false} href="/learn/reflections" className={link}>Weekly reflections</Link>
      <Link prefetch={false} href="/learn/memorise" className={link}>Memorise Scripture</Link>
      <Link prefetch={false} href="/explore" className={link}>Scripture explorer</Link>
      <Link prefetch={false} href="/family" className={link}>Family Bible time</Link>
      <Link prefetch={false} href="/churches/support" className={link}>Church community support</Link>
    </nav>
  </>;
}

function Sessions({ path, prefs, picked }: { path: Path; prefs: Preferences; picked?: string }) {
  const { state, ready, busy, toggleCompleted } = useReading();
  const { next, done } = progress(path, state);
  const select = (reading: string) => pathPreview.update({ focus: path.id, reading });
  const current = path.sessions.find(item => item.id === picked) ?? next ?? path.sessions[0];
  const index = path.sessions.indexOf(current);
  const complete = state.completed.includes(current.id);
  const heading = useRef<HTMLHeadingElement>(null);
  const guide = settings[prefs.setting];

  function open(id: string) {
    select(id);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }

  return <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h2 id="path-title" className="ga-display text-3xl text-[var(--cream)]">{path.label}</h2>
      <p role="status" className="text-sm font-bold text-[var(--teal)]">
        {ready && (next ? done + " of " + path.sessions.length + " complete" : "Path complete! Revisit a reading or choose another focus.")}
      </p>
    </div>
    <div className="grid items-start gap-5 @3xl:grid-cols-[minmax(0,1.8fr)_minmax(15rem,1fr)]">
      <section className="min-w-0 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 leading-7 @lg:p-6">
        <p className="text-sm font-bold text-[var(--teal)]">Reading {index + 1} · {guide.label}{state.saved.includes(current.id) && " · Saved"}</p>
        <h3 ref={heading} tabIndex={-1} className="ga-display mt-2 scroll-mt-32 text-3xl leading-tight text-[var(--cream)]">{current.title}</h3>
        <blockquote className="my-4 border-l-2 border-[var(--accent-hover)] pl-4">
          <p className="font-serif text-xl leading-8 text-[var(--cream)]">{current.text}</p>
          <footer className="mt-2 text-sm text-[var(--text-secondary)]">{current.reference} · World English Bible</footer>
        </blockquote>
        <p>{guide.read}</p>
        {current.note && <aside className="my-3 border-s-2 border-[var(--accent)] ps-3 text-sm leading-6"><strong>GospelArrow reading note</strong> · {current.note}</aside>}
        <details key={current.id} className="my-2 rounded-xl border border-white/15 px-4">
          <summary className="min-h-12 cursor-pointer py-3 font-semibold text-[var(--cream)]">Read {current.passage} in full</summary>
          <div className="space-y-3 pb-4 font-serif text-lg leading-8 text-[var(--cream)]">
            {current.lines.map(line => <p key={line.number} className="ga-reading-copy">
              <sup className="mr-1.5 font-sans text-xs font-bold text-[var(--teal)]">{line.number}</sup>{line.text}
            </p>)}
          </div>
        </details>
        <Link prefetch={false} href={`/explore?passage=${passageKey(current.passage)}&verse=${passageKey(current.verse)}`} className={link}>Explore {current.passage}</Link>
        <p className="font-semibold">{current.question}</p>
        {prefs.minutes >= 10 && <div className="mt-4">
          <p>{guide.recall}</p>
          <Link prefetch={false} href={`/learn/memorise?verse=${passageKey(current.verse)}&passage=${passageKey(current.passage)}`} className={link}>Memorise {current.verse}</Link>
        </div>}
        {prefs.minutes === 20 && <div className="mt-4">
          <p>{current.compare}</p>
          <div className="flex flex-wrap gap-x-5">
            <Link prefetch={false} className={link} href={comparisonPath(current.passage, current.companion)}>Compare with {current.companion}</Link>
            <Link prefetch={false} className={link} href={`/explore?passage=${passageKey(current.companion)}`}>Study {current.companion} →</Link>
          </div>
        </div>}
        <div className="mt-4 border-t border-white/15 pt-4">
          <h4 className="font-bold text-[var(--accent-hover)]">Put it into practice</h4>
          <p>{current.action}</p>
          <Link prefetch={false} className={link} href={`/learn?section=plans&plan=follow-jesus&day=${current.day}`}>Read the reflection and prayer</Link>
        </div>
        <div className="my-3 flex flex-wrap gap-3">
          <button type="button" className={complete ? secondary : action} disabled={!ready || busy}
            onClick={() => { select(current.id); toggleCompleted(current.id); }}>
            {complete ? "Undo completion" : "Mark reading complete"}
          </button>
          {next && next !== current && <button type="button" className={complete ? action : secondary} onClick={() => open(next.id)}>
            Continue to reading {path.sessions.indexOf(next) + 1} →
          </button>}
        </div>
        <p className="text-xs leading-5 text-[var(--text-secondary)]">Completion updates this reading in My library and other plans.</p>
        <ReadingStatus announce />
      </section>
      <div>
        <h3 className="mb-2 font-bold text-[var(--cream)]">All six readings</h3>
        <ol>
          {path.sessions.map((session, i) => <li key={session.id}>
            <button type="button" className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5 aria-current:bg-white/10" aria-current={current === session ? "step" : undefined} onClick={() => open(session.id)}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--teal)]/40 text-sm font-bold text-[var(--teal)]">
                {state.completed.includes(session.id) ? <><span aria-hidden="true">✓</span><span className="sr-only">Reading {i + 1} complete</span></> : i + 1}
              </span>
              <span className="min-w-0 font-semibold">{session.title}
                <span className="block text-sm font-normal text-[var(--text-secondary)]">{session.passage}</span>
              </span>
            </button>
          </li>)}
        </ol>
        <a className={link + " mt-3 text-sm"} download={"gospelarrow-" + path.id + ".txt"} href={"data:text/plain;charset=utf-8," + encodeURIComponent(planText(path, prefs))}>Download this path (TXT)</a>
        <p className="text-sm text-[var(--text-secondary)]">Includes all six passages and activities without your progress.</p>
      </div>
    </div>
  </>;
}
