"use client";

import { useMemo, useRef, useState } from "react";
import { CopyText } from "@/components/courses/CopyText";
import { comparisonPath, pairs, passageKey } from "@/lib/study/pairs";
import {
  books, compareSelection, concordance, library, matchPattern, searchVerses, studySheet,
  type CompareQuery, type Reading, type Result, type Verse,
} from "@/lib/study/readings";
import styles from "./study.module.css";

const action = "inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-current";
const control = "ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-3 text-base";
const heading = "ga-display text-3xl leading-tight text-[var(--cream)]";
const hint = "text-sm leading-6 text-[var(--text-secondary)]";
const sideNames = ["First passage", "Second passage"];
type Side = 0 | 1;
type Selection = [Reading, Reading];

function Highlight({ text, pattern }: { text: string; pattern: RegExp | null }) {
  if (!pattern) return text;
  return text.split(pattern).map((part, i) => i % 2
    ? <mark key={i} className="rounded-sm bg-[#ffdc88] text-[#222014]">{part}</mark> : part);
}

function Search({ query, pattern, setQuery, whole, setWhole, show }: {
  query: string; pattern: ReturnType<typeof matchPattern>; setQuery: (value: string) => void;
  whole: boolean; setWhole: (value: boolean) => void; show: (item: Result, side: Side) => void;
}) {
  const [book, setBook] = useState("");
  const [limit, setLimit] = useState(5);
  const hits = useMemo(() => searchVerses(pattern, book), [pattern, book]);
  const input = useRef<HTMLInputElement>(null);
  return <section className={styles.panel} aria-labelledby="concordance">
    <h2 id="concordance" className={heading}>Find a verse</h2>
    <p className={hint + " mt-2"}>Search {concordance.length.toLocaleString("en-GB")} distinct verses in {library.length} selected readings. The collection covers part of the Bible.</p>
    <div className="mt-4 grid min-w-0 items-end gap-3 @xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
      <label className="min-w-0 font-semibold">Word, phrase or reference
        <input ref={input} type="search" autoComplete="off" maxLength={100} spellCheck={false} placeholder="Try mercy or Mark 10:42–45"
          className={control} value={query} onChange={event => { setQuery(event.target.value); setLimit(5); }} />
      </label>
      <label className="min-w-0 font-semibold">Book
        <select className={control} value={book} onChange={event => { setBook(event.target.value); setLimit(5); }}>
          <option value="">All books</option>
          {books.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="flex min-h-12 items-center gap-2 text-sm font-bold"><input type="checkbox" className="size-5 accent-[var(--teal)]"
        checked={whole} onChange={event => { setWhole(event.target.checked); setLimit(5); }} />Whole words</label>
    </div>
    <div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
      <p role="status" className={hint}>{pattern ? hits.length === 0 ? "No verses found. Try fewer words or another book."
        : hits.length + (hits.length === 1 ? " verse found" : " verses found") + " · Showing " + Math.min(limit, hits.length)
        : "Searches stay in this page. Choose a result to read the surrounding verses."}</p>
      {(query || book || !whole) && <button className="min-h-11 text-sm font-semibold text-[var(--teal)] underline"
        onClick={() => { setBook(""); setLimit(5); setQuery(""); setWhole(true); input.current?.focus(); }}>Clear search</button>}
    </div>
    {hits.length > 0 && <ol className="divide-y divide-[var(--border-subtle)]">
      {hits.slice(0, limit).map(item => <li className="py-4" key={item.verse.reference}>
        <strong className="text-[var(--accent-hover)]">{item.verse.reference}</strong>
        <p className="my-2 font-serif text-lg leading-8"><Highlight pattern={pattern?.text ?? null} text={item.verse.text} /></p>
        <div className="flex flex-wrap gap-2">
          {([0, 1] as const).map(side => <button key={side} className={action} onClick={() => show(item, side)}>
            Open as {side ? "second" : "first"}<span className="sr-only"> · {item.verse.reference}</span>
          </button>)}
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

export function StudyDesk({ initial, origin }: { initial: CompareQuery; origin: string }) {
  const start = compareSelection(initial);
  const [selected, setSelected] = useState<Selection>([start.left, start.right]);
  const [warning, setWarning] = useState(start.invalid);
  const [saved, setSaved] = useState<Verse[]>([]);
  const [query, setQuery] = useState("");
  const [whole, setWhole] = useState(true);
  const [target, setTarget] = useState("");
  const pattern = useMemo(() => matchPattern(query, whole), [query, whole]);
  const [a, b] = selected;
  const pair = pairs.find(p => (p.left === a.reference && p.right === b.reference) || (p.left === b.reference && p.right === a.reference));

  function change(selection: Selection, focus = "") {
    setWarning(false);
    setTarget(focus);
    setSelected(selection);
  }
  function show({ passage, verse }: Result, side: Side) {
    const other = selected[1 - side] === passage ? selected[side] : selected[1 - side];
    const id = "verse-" + side + "-" + verse.number;
    change(side ? [other, passage] : [passage, other], id);
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }
  function toggle(verse: Verse) {
    setSaved(previous => previous.some(item => item.reference === verse.reference)
      ? previous.filter(item => item.reference !== verse.reference) : [...previous, verse]);
  }
  return <>
    <Search {...{ query, pattern, setQuery, whole, setWhole, show }} />
    <section aria-labelledby="compare" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="compare" className={heading}>Compare passages</h2>
        <a href="#sheet" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] underline underline-offset-4">
          My study sheet <span role="status">({saved.length})</span> ↓
        </a>
      </div>
      {warning && <p role="status" className="mt-2">We couldn’t open that pair. Choose two different passages below.</p>}
      <div className="mt-4 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 @lg:p-5">
        <label className="block max-w-md text-sm font-bold text-[var(--teal)]">Guided comparison
          <select className={control + " text-[var(--cream)]"} value={pair?.title ?? ""} onChange={event => {
            const item = pairs.find(p => p.title === event.target.value);
            if (item) change([library.find(p => p.reference === item.left)!, library.find(p => p.reference === item.right)!]);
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
        <button className={action} onClick={() => change([b, a])}>⇄ Swap passages</button>
        <CopyText label="Copy link to these passages" text={origin + comparisonPath(a.reference, b.reference)} />
      </div>
      <p className={hint + " mb-4"}>Use + to add a verse to your study sheet. The copied link opens just the two readings.</p>
      <div className="grid items-start gap-4 @3xl:grid-cols-2">
        {([0, 1] as const).map(side => {
          const reading = selected[side];
          return <section key={side} className={styles.panel}>
            <label className="block text-sm font-bold text-[var(--teal)]">{sideNames[side]}
              <select value={reading.reference} className={control + " text-[var(--cream)]"} onChange={event => {
                const replacement = library.find(p => p.reference === event.target.value);
                if (replacement) change(side ? [a, replacement] : [replacement, b]);
              }}>
                {library.map(p => <option key={p.reference} disabled={p === selected[1 - side]}>{p.reference}</option>)}
              </select>
            </label>
            <h3 className="mt-5 font-semibold text-[var(--accent-hover)]">{reading.reference}</h3>
            <a className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline" href={`/explore?passage=${passageKey(reading.reference)}`} target="_blank" rel="noopener noreferrer">Explore this passage<span className="sr-only"> {reading.reference} in a new tab</span> ↗</a>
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
