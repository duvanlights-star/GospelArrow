"use client";

import { useMemo, useRef, useState } from "react";
import { CopyText } from "@/components/courses/CopyText";
import Link from "next/link";
import { StudyLanguagePicker, useGuideLanguage } from "./StudyLanguage";
import { StudyGuide, type GuideData } from "./StudyGuide";
import { deskLabels } from "@/lib/study/desk-labels";
import { explorePath, memorisePath } from "@/lib/explore/links";
import { comparisonLink, withLanguage, type SelectedVerse } from "@/lib/study/navigation";
import { studyPairs as pairs } from "@/lib/study/pairs";
import type { Reading, Result, studyStart, matchPattern } from "@/lib/study/readings";
import { noteLimit, type StudyEntry as Entry } from "@/lib/study/draft";
import type { Comparison, RestoredComparison } from "@/lib/study/draft-library";
import { draftLabels } from "@/lib/study/draft-labels";
import { DraftBadge, StudyDraft } from "./StudyDraft";
import { careForVerse, translatedCare } from "@/lib/explore/care";
import styles from "./study.module.css";

const action = "inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-current";
const control = "ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-3 text-base";
const heading = "ga-display text-3xl leading-tight text-[var(--cream)]";
const hint = "text-sm leading-6 text-[var(--text-secondary)]";
type Side = 0 | 1;
type Selection = [Reading, Reading];
type StudyIndex = typeof import("@/lib/study/readings");
type Initial = ReturnType<typeof studyStart>;
type StudyRequest = "search" | [string, string];

function ReadingNote({ text }: { text?: string }) {
  const [language] = useGuideLanguage();
  return text ? <aside className={hint + " my-3 border-s-2 border-[var(--accent)] ps-3"}>
    <strong className="text-[var(--cream)]">{deskLabels(language).note}</strong> · {text}
  </aside> : null;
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
  const [language] = useGuideLanguage();
  const t = deskLabels(language);
  const [book, setBook] = useState("");
  const [limit, setLimit] = useState(5);
  const hits = useMemo(() => index?.searchVerses(pattern, book) ?? [], [index, pattern, book]);
  const input = useRef<HTMLInputElement>(null);
  return <section className={styles.panel} aria-labelledby="concordance">
    <h2 id="concordance" className={heading}>{t.find}</h2>
    <p className={hint + " mt-2"}>{language !== "en" ? t.web : <>Search {initial.count.toLocaleString("en-GB")} distinct verses in {initial.references.length} selected readings. The collection covers part of the Bible.</>}</p>
    <div className="mt-4 grid min-w-0 items-end gap-3 @xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
      <label className="min-w-0 font-semibold">{t.search}
        <input ref={input} type="search" autoComplete="off" maxLength={100} spellCheck={false} dir="ltr" lang="en" placeholder="mercy · Mark 10:42–45"
          className={control} value={query} onChange={event => { setQuery(event.target.value); setLimit(5); }} />
      </label>
      <label className="min-w-0 font-semibold">{t.book}
        <select className={control} value={book} onChange={event => { setBook(event.target.value); setLimit(5); }}>
          <option value="">{t.books}</option>
          {initial.books.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="flex min-h-12 items-center gap-2 text-sm font-bold"><input type="checkbox" className="size-5 accent-[var(--teal)]"
        checked={whole} onChange={event => { setWhole(event.target.checked); setLimit(5); }} />{t.whole}</label>
    </div>
    <div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
      <p role="status" className={hint}>{loading ? t.loading : failed ? t.failed : pattern ? hits.length === 0 ? t.none
        : language === "en" ? hits.length + (hits.length === 1 ? " verse found" : " verses found") + " · Showing " + Math.min(limit, hits.length)
          : t.results + " · " + hits.length + " · " + t.show + " " + Math.min(limit, hits.length)
        : t.searchHelp}</p>
      {failed && <button type="button" className={action} onClick={retry}>{t.retry}</button>}
      {(query || book || !whole) && <button className="min-h-11 text-sm font-semibold text-[var(--teal)] underline"
        onClick={() => { setBook(""); setLimit(5); setQuery(""); setWhole(true); input.current?.focus(); }}>{t.clear}</button>}
    </div>
    {hits.length > 0 && <ol className="divide-y divide-[var(--border-subtle)]">
      {hits.slice(0, limit).map(item => <li className="py-4" key={item.verse.reference}>
        <strong className="text-[var(--accent-hover)]">{item.verse.reference}</strong>
        <ReadingNote text={careForVerse(item.verse.reference, language)} />
        <p lang="en" dir="ltr" className="my-2 font-serif text-lg leading-8"><Highlight pattern={pattern?.text ?? null} text={item.verse.text} /></p>
        <div className="flex flex-wrap gap-2">
          {([0, 1] as const).map(side => <button key={side} className={action} onClick={() => show(item, side)}>
            {side ? t.secondResult : t.firstResult}<span className="sr-only"> · {item.verse.reference}</span>
          </button>)}
          <a className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4"
            href={withLanguage(explorePath(item.passage.reference, item.verse.reference), language)} target="_blank" rel="noopener noreferrer">
            {t.explore} <bdi dir="ltr">{item.verse.reference}</bdi><span className="sr-only"> {t.newTab}</span> ↗
          </a>
        </div>
      </li>)}
    </ol>}
    {hits.length > limit && <button className={action} onClick={() => setLimit(limit + 10)}>{t.more}</button>}
  </section>;
}

function Sheet({ saved, toggle, setSaved, comparison, onRestore }: {
  saved: Entry[]; toggle: (verse: Entry) => void; setSaved: (entries: Entry[]) => void;
  comparison: Comparison; onRestore: (comparison: RestoredComparison) => void;
}) {
  const [language] = useGuideLanguage();
  const t = deskLabels(language);
  const [notes, setNotes] = useState("");
  return <section id="sheet" tabIndex={-1} aria-labelledby="sheet-title" className={styles.panel + " mt-6 scroll-mt-24"}>
    <h2 id="sheet-title" className={heading}>{t.sheet}</h2>
    <p id="draft-privacy" className={hint + " mt-2"}>{draftLabels(language).privacy}</p>
    {[...new Set(saved.map(verse => careForVerse(verse.reference, language)))].map(text => text && <ReadingNote key={text} text={text} />)}
    <ul className="my-4 divide-y divide-[var(--border-subtle)]">
      {saved.map(verse => <li key={verse.reference} className="py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <strong className="text-[var(--accent-hover)]">{verse.reference}</strong>
          <a className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline" href={withLanguage(memorisePath(verse.passage, verse.reference), language)} target="_blank" rel="noopener noreferrer">{t.memorise}<span className="sr-only"> {verse.reference} {t.newTab}</span> ↗</a>
          <button className="min-h-11 text-sm font-bold text-[var(--teal)] underline" onClick={() => toggle(verse)}>{t.remove}<span className="sr-only"> {verse.reference}</span></button>
        </div>
        <p lang="en" dir="ltr" className="font-serif text-lg leading-8">{verse.text}</p>
      </li>)}
    </ul>
    <label className="block font-bold">{t.notes}
      <textarea dir="auto" aria-describedby="draft-privacy" className={control + " py-3 font-normal"} rows={4} maxLength={noteLimit} spellCheck={false} autoComplete="off"
        value={notes} onChange={event => setNotes(event.target.value)}
        placeholder={language === "en" ? "What changed when you read these verses in context? What question remains?" : t.customQuestion} />
    </label>
    <StudyDraft entries={saved} notes={notes} comparison={comparison} replace={(entries, value, restored) => {
      if (restored) onRestore(restored);
      setSaved(entries);
      setNotes(value);
    }} />
    <a className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4" href="#compare">↑ {t.compare}</a>
  </section>;
}

export function StudyDesk({ initial, origin, guides, focus }: {
  initial: Initial; origin: string; guides: GuideData; focus?: SelectedVerse;
}) {
  const [language, , displayLanguage] = useGuideLanguage();
  const t = deskLabels(language);
  const [selected, setSelected] = useState<Selection>([initial.left, initial.right]);
  const [warning, setWarning] = useState(initial.invalid);
  const [index, setIndex] = useState<StudyIndex | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState<StudyRequest | null>(null);
  const pending = useRef<StudyRequest>("search");
  const [saved, setSaved] = useState<Entry[]>([]);
  const [query, setQuery] = useState("");
  const [whole, setWhole] = useState(true);
  const [target, setTarget] = useState(focus);
  const pattern = useMemo(() => index?.matchPattern(query, whole) ?? null, [index, query, whole]);
  const [a, b] = selected;
  const pair = pairs.find(p => (p.left === a.reference && p.right === b.reference) || (p.left === b.reference && p.right === a.reference));

  function restoreComparison({ pair, language, focus }: RestoredComparison) {
    // Supersede any pending pair load. The public address can contain only
    // validated references and locale, never a draft id, name, notes or marks.
    pending.current = "search";
    setWarning(false);
    setFailed(null);
    displayLanguage(language);
    setSelected(pair);
    setTarget(focus);
    window.history.replaceState(null, "", comparisonLink(pair[0].reference, pair[1].reference, language, focus));
  }

  function change(selection: Selection, next = target) {
    setWarning(false);
    setFailed(previous => previous === "search" ? previous : null);
    const kept = next && selection.some(item => item.reference === next.passage) ? next : undefined;
    setTarget(kept);
    window.history.replaceState(null, "", comparisonLink(selection[0].reference, selection[1].reference, language, kept));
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
    change(side ? [other, passage] : [passage, other], { passage: passage.reference, verse: verse.reference });
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }
  function toggle(verse: Entry) {
    setSaved(previous => previous.some(item => item.reference === verse.reference)
      ? previous.filter(item => item.reference !== verse.reference) : [...previous, verse]);
  }
  return <div dir={t.dir} lang={language}>
    <div className="mb-4"><StudyLanguagePicker path={comparisonLink(a.reference, b.reference, "en", target)} /></div>
    <Search {...{ initial, index, loading, query, pattern, whole, setWhole, show }}
      setQuery={search} failed={failed === "search"} retry={() => void load("search")} />
    <section aria-labelledby="compare" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="compare" tabIndex={-1} className={heading + " scroll-mt-24"}>{t.compare}</h2>
        <a href="#sheet" className="inline-flex min-h-11 flex-wrap items-center gap-x-2 text-sm font-bold text-[var(--teal)] underline underline-offset-4">
          {t.sheet} <span role="status">({saved.length})</span><DraftBadge /> ↓
        </a>
      </div>
      {warning && <p role="status" className="mt-2">{t.invalid}</p>}
      {failed && failed !== "search" && <div className="mt-2 flex flex-wrap items-center gap-3">
        <p role="alert">{t.failed}</p>
        <button type="button" className={action} onClick={() => void load(failed)}>{t.retry}</button>
      </div>}
      <div className="mt-4 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 @lg:p-5">
        <label className="block max-w-md text-sm font-bold text-[var(--teal)]">{t.guided}
          <select aria-busy={loading} className={control + " text-[var(--cream)]"} value={pair?.title ?? ""} onChange={event => {
            const item = pairs.find(p => p.title === event.target.value);
            if (item) void load([item.left, item.right]);
          }}>
            <option value="" disabled>{t.custom}</option>
            {pairs.map(p => <option key={p.title} value={p.title}>{guides.titles[p.title]?.[language] ?? p.title}</option>)}
          </select>
        </label>
        <div aria-live="polite" className="mt-4 max-w-3xl space-y-2 leading-7">
          <StudyGuide key={(pair?.title ?? "") + language} pair={pair} data={guides} />
        </div>
      </div>
      <div className="my-3 flex flex-wrap items-center justify-between gap-2">
        <button disabled={loading} className={action} onClick={() => change([b, a])}>⇄ {t.swap}</button>
        <CopyText label={t.copyPair} text={origin + comparisonLink(a.reference, b.reference, language, target)} />
      </div>
      <p className={hint + " mb-4"}>{t.add}</p>
      <div className="grid items-start gap-4 @3xl:grid-cols-2">
        {([0, 1] as const).map(side => {
          const reading = selected[side];
          const targetVerse = target?.passage === reading.reference ? reading.verses.find(verse => verse.reference === target.verse) : undefined;
          return <section key={side} className={styles.panel}>
            <label className="block text-sm font-bold text-[var(--teal)]">{side ? t.second : t.first}
              <select aria-busy={loading} lang="en" dir="ltr" value={reading.reference} className={control + " text-[var(--cream)]"} onChange={event => {
                const replacement = event.target.value;
                void load(side ? [a.reference, replacement] : [replacement, b.reference]);
              }}>
                {initial.references.map(ref => <option key={ref} disabled={ref === selected[1 - side].reference}>{ref}</option>)}
              </select>
            </label>
            <h3 className="mt-5 font-semibold text-[var(--accent-hover)]"><bdi lang="en" dir="ltr">{reading.reference}</bdi></h3>
            <ReadingNote text={translatedCare(reading.reference, language)} />
            <a className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline" href={withLanguage(explorePath(reading.reference, targetVerse?.reference), language)} target="_blank" rel="noopener noreferrer">
              {t.explore} <bdi>{targetVerse?.reference ?? t.thisPassage}</bdi><span className="sr-only"> {reading.reference} {t.newTab}</span> ↗
            </a>
            <div className="mt-3 space-y-2">
              {reading.verses.map(verse => {
                const active = saved.some(row => row.reference === verse.reference);
                const id = "verse-" + side + "-" + verse.number;
                return <div key={id} className={styles.line} id={id} tabIndex={-1} data-target={verse === targetVerse}>
                  <button type="button" aria-pressed={active} aria-label={t.sheet + " · " + verse.reference} onClick={() => toggle({ ...verse, passage: reading.reference })}>
                    {active ? "✓" : "+"}
                  </button>
                  <p lang="en" dir="ltr"><sup className="font-sans text-xs font-bold text-[var(--teal)]">{verse.number}</sup> <Highlight pattern={pattern?.text ?? null} text={verse.text} /></p>
                </div>;
              })}
            </div>
          </section>;
        })}
      </div>
    </section>
    <Sheet saved={saved} setSaved={setSaved} toggle={toggle} comparison={{ left: a.reference, right: b.reference, focus: target }}
      onRestore={restoreComparison} />
    <nav className="mt-6 flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4">
      <Link prefetch={false} href={withLanguage(explorePath(target?.passage ?? a.reference, target?.verse), language)}>{t.explorer}</Link>
      <Link prefetch={false} href={withLanguage(memorisePath(target?.passage ?? a.reference, target?.verse ?? a.verses[0].reference), language)}>{t.memory}</Link>
      <Link prefetch={false} href="/courses">{t.deeper}</Link>
    </nav>
  </div>;
}
