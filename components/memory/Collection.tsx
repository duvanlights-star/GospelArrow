"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { passageKey } from "@/lib/study/pairs";
import { findReferences } from "@/lib/memory/practice";
import { createDeck, dueDate, nextDelay, readMarks, reviewQueue, type Action } from "@/lib/memory/reviews";

const deck = createDeck(() => window);
const serverSnapshot = () => null;
const pageSize = 8;
const heading = "ga-display text-2xl text-[var(--cream)]";
const quiet = "min-h-11 px-2 text-sm font-semibold text-[var(--teal)] hover:underline disabled:opacity-50";
const row = "flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-black/10 px-3 py-2 text-sm font-semibold hover:border-[var(--teal)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)]";
const ratings = [
  ["again", "More practice"], ["steady", "Getting there"], ["comfortable", "Comfortable"],
] as const;
const formatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

function practiceLink(verse: string) {
  return { pathname: "/learn/memorise", query: { verse }, hash: "verse" };
}

function Day({ day }: { day: string }) {
  return <time dateTime={day}>{formatter.format(new Date(day + "T00:00:00Z"))}</time>;
}

type Props = { id: string; references: string[]; starters: string[] };

function Finder({ id, references, starters }: Props) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [browse, setBrowse] = useState(false);
  const searching = browse || Boolean(query.trim());
  const results = searching ? findReferences(references, query) : starters;
  const offset = pageSize * page;
  return (
    <section id="choose" tabIndex={-1} aria-labelledby="finder-title" className="ga-surface min-w-0 scroll-mt-24 rounded-2xl p-4 @lg:p-5">
      <h2 className={heading} id="finder-title">Choose a verse</h2>
      <label className="mt-3 block text-sm font-medium">
        Find by reference
        <input type="search" value={query} maxLength={70} autoComplete="off" autoCorrect="off" spellCheck={false}
          placeholder="e.g. Mark 10:45" onChange={event => { setQuery(event.target.value); setPage(0); setBrowse(false); }}
          className="ga-control mt-2 block min-h-11 w-full px-3 text-base font-normal" />
      </label>
      <p role="status" aria-atomic="true" className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
        {!searching ? "Short verses to try" : !results.length ? "No match in these readings. Try the book name or a different chapter."
          : (offset + 1) + "–" + Math.min(offset + pageSize, results.length) + " of " + results.length + " references"}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {results.slice(offset, offset + pageSize).map(reference => {
          const key = passageKey(reference);
          return <Link key={key} href={practiceLink(key)} prefetch={false}
            className={row} aria-current={key === id ? "page" : undefined}>{reference}{key === id && <span aria-hidden="true">✓</span>}</Link>;
        })}
      </div>
      {searching ? (
        <div className="mt-2 flex flex-wrap gap-x-2">
          {results.length > pageSize && <>
            <button type="button" className={quiet} disabled={!offset} onClick={() => setPage(page - 1)}>Previous matches</button>
            <button type="button" className={quiet} disabled={offset + pageSize >= results.length} onClick={() => setPage(page + 1)}>Next matches</button>
          </>}
          <button type="button" className={quiet} onClick={() => { setQuery(""); setPage(0); setBrowse(false); }}>Short verses</button>
        </div>
      ) : <button type="button" className={quiet + " mt-2"} onClick={() => setBrowse(true)}>Browse all {references.length.toLocaleString("en-GB")} verses</button>}
    </section>
  );
}

export function Collection(props: Props) {
  const { id, references } = props;
  const catalogue = useMemo(() => new Map(references.map(reference => [passageKey(reference), reference])), [references]);
  const state = useSyncExternalStore(deck.subscribe, deck.snapshot, serverSnapshot);
  const [changed, setChanged] = useState(false);
  const [limit, setLimit] = useState(5);
  const today = state?.today ?? "";
  const marks = readMarks(state?.raw ?? null, catalogue, today);
  const current = marks.get(id);
  const ordered = reviewQueue(marks);
  const due = ordered.filter(item => item.due <= today);
  const next = due.find(item => item.id !== id);
  const change = (action: Action) => setChanged(!deck.change(catalogue, id, action, current));

  return (
    <aside aria-label="Verse collection" className="min-w-0 space-y-5">
      <section id="saved" tabIndex={-1} aria-labelledby="saved-title" className="ga-surface min-w-0 scroll-mt-24 rounded-2xl p-4 @lg:p-5">
        <h2 className={heading} id="saved-title">Saved verses</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
          Saved references and review dates stay in this browser, even when signed in. Anyone using it can see them.
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <strong>{catalogue.get(id)}</strong>
          <button type="button" disabled={!state} onClick={() => change(current ? "remove" : "save")}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/45 bg-[var(--teal-glow)] px-3 py-2 text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-60">
            {current ? "Remove verse" : "Save verse"}
          </button>
        </div>
        {current && (
          <fieldset className="mt-3 min-w-0">
            <legend className="text-sm font-bold">How did that feel?</legend>
            <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Choose when to practise again.</p>
            <div className="mt-2 space-y-1.5">
              {ratings.map(([rating, label]) => {
                const days = nextDelay(current.days, rating);
                return <button key={rating} type="button" onClick={() => change(rating)} className={row + " w-full flex-wrap justify-between text-start"}>
                  {label} <span className="text-[var(--teal)]">{days === 1 ? "Tomorrow" : "In " + days + " days"}</span>
                </button>;
              })}
            </div>
          </fieldset>
        )}
        <div role="status" aria-atomic="true" className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
          {current && <p className="text-[var(--teal)]">{dueDate(current) <= today ? "Ready to practise today." : <>Next review · <Day day={dueDate(current)} /></>}</p>}
          {state && <p>{marks.size ? marks.size + " saved · " + due.length + " ready to revisit" : "Save a verse to choose a review time."}</p>}
        </div>
        {changed && <p role="alert" className="mt-2 text-sm text-[var(--coral)]">Your list changed. Check the latest dates and try again.</p>}
        {state?.temporary && <p role="alert" className="mt-2 text-sm text-[var(--coral)]">Browser storage is unavailable. Changes are temporary in this tab. Earlier saves may return when you reload.</p>}
        {next && <Link className={quiet + " mt-2 inline-flex items-center gap-1"} prefetch={false}
          href={practiceLink(next.id)}>Practise next due verse →</Link>}
        {ordered.length > 0 && <ul className="mt-3 space-y-2">
          {ordered.slice(0, limit).map(item =>
            <li key={item.id}>
              <Link className={row + " flex-wrap justify-between"} href={practiceLink(item.id)}
                aria-current={item.id === id ? "page" : undefined} prefetch={false}>
                {catalogue.get(item.id)}
                <span className="text-xs font-medium text-[var(--text-secondary)]">{item.due <= today ? "Ready" : <Day day={item.due} />}</span>
              </Link>
            </li>)}
        </ul>}
        {ordered.length > limit && <button type="button" className={quiet} onClick={() => setLimit(limit + 10)}>Show more saved verses</button>}
      </section>
      <Finder {...props} />
    </aside>
  );
}
