"use client";

import { useMemo, useRef, useState } from "react";
import { CopyText } from "@/components/courses/CopyText";
import { comparisonPath, studyPairs as pairs, passageKey } from "@/lib/study/pairs";
import type { Reading, Result, Verse, studyStart, matchPattern } from "@/lib/study/readings";
import { studySheet } from "@/lib/study/sheet";
import { careForVerse, careNotes } from "@/lib/explore/care";
import styles from "./study.module.css";

const action = "inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-current";
const control = "ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-3 text-base";
const heading = "ga-display text-3xl leading-tight text-[var(--cream)]";
const hint = "text-sm leading-6 text-[var(--text-secondary)]";
const sideNames = ["First passage", "Second passage"];
type Side = 0 | 1;
type Selection = [Reading, Reading];
type StudyIndex = typeof import("@/lib/study/readings");
type Initial = ReturnType<typeof studyStart>;
type StudyRequest = "search" | [string, string];

function ReadingNote({ text }: { text?: string }) {
  return text ? <aside className={hint + " my-3 border-s-2 border-[var(--accent)] ps-3"}>
    <strong className="text-[var(--cream)]">GospelArrow reading note</strong> · {text}
  </aside> : null;
}

function explorePath(reading: Reading, verse?: Verse) {
  const path = "/explore?passage=" + passageKey(reading.reference);
  return verse ? path + "&verse=" + passageKey(verse.reference) : path;
}

function Highlight({ text, pattern }: { text: string; pattern: RegExp | null }) {
  if (!pattern) return text;
  return text.split(pattern).map((part, i) => i % 2
    ? <mark key={i} className="rounded-sm bg-[#ffdc88] text-[#222014]">{part}</mark> : part);
}

function Search({ initial, index, loading, failed, retry, query, pattern, setQuery, whole, setWhole, show }: {
  initial: Initial; index: StudyIndex | null; loading: boolean; failed: boolean; retry: () => void;
  query: string; pattern: ReturnType<typeof matchPattern>; setQuery: (value: string) => void;
  whole: boolean; setWhole: (value: boolean) => void; show: (item: Result, side: Side) => void;
}) {
  const [book, setBook] = useState("");
  const [limit, setLimit] = useState(5);
  const hits = useMemo(() => index?.searchVerses(pattern, book) ?? [], [index, pattern, book]);
  const input = useRef<HTMLInputElement>(null);
  return <section className={styles.panel} aria-labelledby="concordance">
    <h2 id="concordance" className={heading}>Find a verse</h2>
    <p className={hint + " mt-2"}>Search {initial.count.toLocaleString("en-GB")} distinct verses in {initial.references.length} selected readings. The collection covers part of the Bible.</p>
    <div className="mt-4 grid min-w-0 items-end gap-3 @xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
      <label className="min-w-0 font-semibold">Word, phrase or reference
        <input ref={input} type="search" autoComplete="off" maxLength={100} spellCheck={false} placeholder="Try mercy or Mark 10:42–45"
          className={control} value={query} onChange={event => { setQuery(event.target.value); setLimit(5); }} />
      </label>
      <label className="min-w-0 font-semibold">Book
        <select className={control} value={book} onChange={event => { setBook(event.target.value); setLimit(5); }}>
          <option value="">All books</option>
          {initial.books.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="flex min-h-12 items-center gap-2 text-sm font-bold"><input type="checkbox" className="size-5 accent-[var(--teal)]"
        checked={whole} onChange={event => { setWhole(event.target.checked); setLimit(5); }} />Whole words</label>
    </div>
    <div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
      <p role="status" className={hint}>{loading ? "Loading the verse index…" : failed ? "The verse index couldn’t load. The two passages below are still available." : pattern ? hits.length === 0 ? "No verses found. Try fewer words or another book."
        : hits.length + (hits.length === 1 ? " verse found" : " verses found") + " · Showing " + Math.min(limit, hits.length)
        : "Searches stay in this page. Choose a result to read the surrounding verses."}</p>
      {failed && <button type="button" className={action} onClick={retry}>Try again</button>}
      {(query || book || !whole) && <button className="min-h-11 text-sm font-semibold text-[var(--teal)] underline"
        onClick={() => { setBook(""); setLimit(5); setQuery(""); setWhole(true); input.current?.focus(); }}>Clear search</button>}
    </div>
    {hits.length > 0 && <ol className="divide-y divide-[var(--border-subtle)]">
      {hits.slice(0, limit).map(item => <li className="py-4" key={item.verse.reference}>
        <strong className="text-[var(--accent-hover)]">{item.verse.reference}</strong>
        <ReadingNote text={careForVerse(item.verse.reference)} />
        <p className="my-2 font-serif text-lg leading-8"><Highlight pattern={pattern?.text ?? null} text={item.verse.text} /></p>
        <div className="flex flex-wrap gap-2">
          {([0, 1] as const).map(side => <button key={side} className={action} onClick={() => show(item, side)}>
            Open as {side ? "second" : "first"}<span className="sr-only"> · {item.verse.reference}</span>
          </button>)}
          <a className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4"
            href={explorePath(item.passage, item.verse)} target="_blank" rel="noopener noreferrer">
            Explore {item.verse.reference}<span className="sr-only"> in a new tab</span> ↗
          </a>
        </div>
      </li>)}
    </ol>}
    {hits.length > limit && <button className={action} onClick={() => setLimit(limit + 10)}>Show more results</button>}
  </section>;
}

function Sheet({ saved, toggle }: { saved: Verse[]; toggle: (verse: Verse) => void }) {
  const [notes, setNotes] = useState("");
  return <section id="sheet" className={styles.panel + " mt-6 scroll-mt-24"}>
    <h2 className={heading}>My study sheet</h2>
    <p className={hint + " mt-2"}>Verses and notes stay on this page. Download a copy before leaving or reloading. Anyone with the file can read it.</p>
    {[...new Set(saved.map(verse => careForVerse(verse.reference)))].map(text => text && <ReadingNote key={text} text={text} />)}
    <ul className="my-4 divide-y divide-[var(--border-subtle)]">
      {saved.map(verse => <li key={verse.reference} className="py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <strong className="text-[var(--accent-hover)]">{verse.reference}</strong>
          <a className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline" href={`/learn/memorise?verse=${passageKey(verse.reference)}`} target="_blank" rel="noopener noreferrer">Memorise<span className="sr-only"> {verse.reference} in a new tab</span> ↗</a>
          <button className="min-h-11 text-sm font-bold text-[var(--teal)] underline" onClick={() => toggle(verse)}>Remove<span className="sr-only"> {verse.reference}</span></button>
        </div>
        <p className="font-serif text-lg leading-8">{verse.text}</p>
      </li>)}
    </ul>
    <label className="block font-bold">My notes
      <textarea className={control + " py-3 font-normal"} rows={4} maxLength={6000} spellCheck={false} autoComplete="off"
        value={notes} onChange={event => setNotes(event.target.value)}
        placeholder="What changed when you read these verses in context? What question remains?" />
    </label>
    {saved.length || notes.trim() ? <a download="GospelArrow-study-sheet.txt" className={action + " mt-4"}
      href={"data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + studySheet(saved, notes).toWellFormed())}>Download study sheet</a>
      : <p className={hint + " mt-3"}>Add a verse or write a note to make a text file.</p>}
  </section>;
}

export function StudyDesk({ initial, origin }: { initial: Initial; origin: string }) {
  const [selected, setSelected] = useState<Selection>([initial.left, initial.right]);
  const [warning, setWarning] = useState(initial.invalid);
  const [index, setIndex] = useState<StudyIndex | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState<StudyRequest | null>(null);
  const pending = useRef<StudyRequest>("search");
  const [saved, setSaved] = useState<Verse[]>([]);
  const [query, setQuery] = useState("");
  const [whole, setWhole] = useState(true);
  const [target, setTarget] = useState("");
  const pattern = useMemo(() => index?.matchPattern(query, whole) ?? null, [index, query, whole]);
  const [a, b] = selected;
  const pair = pairs.find(p => (p.left === a.reference && p.right === b.reference) || (p.left === b.reference && p.right === a.reference));

  function change(selection: Selection, focus = "") {
    setWarning(false);
    setFailed(previous => previous === "search" ? previous : null);
    setTarget(focus);
    setSelected(selection);
  }

  async function load(request: StudyRequest) {
    // Keep the latest passage choice if the reader moves on while the index loads.
    if (!loading || request !== "search") pending.current = request;
    if (loading) return;
    setFailed(null);
    if (!index) setLoading(true);
    try {
      const data = index ?? await import("@/lib/study/readings");
      if (!index) setIndex(data);
      const desired = pending.current;
      if (desired !== "search") {
        const left = data.library.find(item => item.reference === desired[0]);
        const right = data.library.find(item => item.reference === desired[1]);
        if (left && right && left !== right) change([left, right]);
      }
    } catch {
      setFailed(pending.current);
    } finally {
      setLoading(false);
    }
  }

  function search(value: string) {
    setQuery(value);
    if (value.trim() && !index && failed !== "search") void load("search");
    if (!value.trim() && failed === "search") setFailed(null);
  }

  function show({ passage, verse }: Result, side: Side) {
    const other = selected[1 - side].reference === passage.reference ? selected[side] : selected[1 - side];
    const id = "verse-" + side + "-" + verse.number;
    change(side ? [other, passage] : [passage, other], id);
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }
  function toggle(verse: Verse) {
    setSaved(previous => previous.some(item => item.reference === verse.reference)
      ? previous.filter(item => item.reference !== verse.reference) : [...previous, verse]);
  }
  return <>
    <Search {...{ initial, index, loading, query, pattern, whole, setWhole, show }}
      setQuery={search} failed={failed === "search"} retry={() => void load("search")} />
    <section aria-labelledby="compare" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="compare" className={heading}>Compare passages</h2>
        <a href="#sheet" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] underline underline-offset-4">
          My study sheet <span role="status">({saved.length})</span> ↓
        </a>
      </div>
      {warning && <p role="status" className="mt-2">We couldn’t open that pair. Choose two different passages below.</p>}
      {failed && failed !== "search" && <div className="mt-2 flex flex-wrap items-center gap-3">
        <p role="alert">The new passages couldn’t load. Your study sheet is unchanged.</p>
        <button type="button" className={action} onClick={() => void load(failed)}>Try again</button>
      </div>}
      <div className="mt-4 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 @lg:p-5">
        <label className="block max-w-md text-sm font-bold text-[var(--teal)]">Guided comparison
          <select aria-busy={loading} className={control + " text-[var(--cream)]"} value={pair?.title ?? ""} onChange={event => {
            const item = pairs.find(p => p.title === event.target.value);
            if (item) void load([item.left, item.right]);
          }}>
            <option value="" disabled>Custom passages</option>
            {pairs.map(p => <option key={p.title}>{p.title}</option>)}
          </select>
        </label>
        <div aria-live="polite" className="mt-4 max-w-3xl space-y-2 leading-7">
          {pair && <p>{pair.context}</p>}
          <p className="font-semibold text-[var(--cream)]">{pair?.question ?? "Who is speaking to whom in each reading? Where do the two passages agree, and what would be lost if we treated them as identical?"}</p>
        </div>
      </div>
      <div className="my-3 flex flex-wrap items-center justify-between gap-2">
        <button disabled={loading} className={action} onClick={() => change([b, a])}>⇄ Swap passages</button>
        <CopyText label="Copy link to these passages" text={origin + comparisonPath(a.reference, b.reference)} />
      </div>
      <p className={hint + " mb-4"}>Use + to add a verse to your study sheet. The copied link opens just the two readings.</p>
      <div className="grid items-start gap-4 @3xl:grid-cols-2">
        {([0, 1] as const).map(side => {
          const reading = selected[side];
          const targetVerse = reading.verses.find(verse => target === "verse-" + side + "-" + verse.number);
          return <section key={side} className={styles.panel}>
            <label className="block text-sm font-bold text-[var(--teal)]">{sideNames[side]}
              <select aria-busy={loading} value={reading.reference} className={control + " text-[var(--cream)]"} onChange={event => {
                const replacement = event.target.value;
                void load(side ? [a.reference, replacement] : [replacement, b.reference]);
              }}>
                {initial.references.map(ref => <option key={ref} disabled={ref === selected[1 - side].reference}>{ref}</option>)}
              </select>
            </label>
            <h3 className="mt-5 font-semibold text-[var(--accent-hover)]">{reading.reference}</h3>
            <ReadingNote text={careNotes[reading.reference]} />
            <a className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline" href={explorePath(reading, targetVerse)} target="_blank" rel="noopener noreferrer">
              Explore {targetVerse?.reference ?? "this passage"}<span className="sr-only"> {reading.reference} in a new tab</span> ↗
            </a>
            <div className="mt-3 space-y-2">
              {reading.verses.map(verse => {
                const active = saved.some(row => row.reference === verse.reference);
                const id = "verse-" + side + "-" + verse.number;
                return <div key={id} className={styles.line} id={id} tabIndex={-1} data-target={id === target}>
                  <button type="button" aria-pressed={active} aria-label={"Study sheet · " + verse.reference} onClick={() => toggle(verse)}>
                    {active ? "✓" : "+"}
                  </button>
                  <p><sup className="font-sans text-xs font-bold text-[var(--teal)]">{verse.number}</sup> <Highlight pattern={pattern?.text ?? null} text={verse.text} /></p>
                </div>;
              })}
            </div>
          </section>;
        })}
      </div>
    </section>
    <Sheet saved={saved} toggle={toggle} />
  </>;
}
