"use client";

import { useGuideLanguage } from "@/components/study/StudyLanguage";
import { memoryLabels } from "@/lib/memory/labels";

import Link from "next/link";
import { useState } from "react";
import { passageKey } from "@/lib/study/pairs";
import { findReferences } from "@/lib/memory/practice";
import { dueDate, nextDelay, type Action } from "@/lib/memory/reviews";
import { Day, practiceLink, useReviews } from "./Reviews";

const pageSize = 8;
const heading = "ga-display text-2xl text-[var(--cream)]";
const quiet = "min-h-11 px-2 text-sm font-semibold text-[var(--teal)] hover:underline disabled:opacity-50";
const row = "flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-black/10 px-3 py-2 text-sm font-semibold hover:border-[var(--teal)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)]";
const ratings = ["again", "steady", "comfortable"] as const;

type Props = { id: string; references: string[]; starters: string[] };

function Finder({ id, references, starters }: Props) {
  const [language] = useGuideLanguage();
  const t = memoryLabels(language);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [browse, setBrowse] = useState(false);
  const searching = browse || Boolean(query.trim());
  const results = searching ? findReferences(references, query) : starters;
  const offset = pageSize * page;
  return (
    <section id="choose" tabIndex={-1} aria-labelledby="finder-title" className="ga-surface min-w-0 scroll-mt-24 rounded-2xl p-4 @lg:p-5">
      <h2 className={heading} id="finder-title">{t.choose}</h2>
      <label className="mt-3 block text-sm font-medium">
        {t.find}
        <input dir="ltr" lang="en" type="search" value={query} maxLength={70} autoComplete="off" autoCorrect="off" spellCheck={false}
          placeholder="e.g. Mark 10:45" onChange={event => { setQuery(event.target.value); setPage(0); setBrowse(false); }}
          className="ga-control mt-2 block min-h-11 w-full px-3 text-base font-normal" />
      </label>
      <p role="status" aria-atomic="true" className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
        {!searching ? language === "en" ? "Short verses to try" : t.short : !results.length ? t.none
          : <bdi dir="ltr">{offset + 1}–{Math.min(offset + pageSize, results.length)}{language === "en" ? " of " + results.length + " references" : " / " + results.length}</bdi>}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {results.slice(offset, offset + pageSize).map(reference => {
          const key = passageKey(reference);
          return <Link key={key} href={practiceLink(key, language)} prefetch={false}
            className={row} aria-current={key === id ? "page" : undefined}><bdi lang="en" dir="ltr">{reference}</bdi>{key === id && <span aria-hidden="true">✓</span>}</Link>;
        })}
      </div>
      {searching ? (
        <div className="mt-2 flex flex-wrap gap-x-2">
          {results.length > pageSize && <>
            <button type="button" className={quiet} disabled={!offset} onClick={() => setPage(page - 1)}>{t.prev}</button>
            <button type="button" className={quiet} disabled={offset + pageSize >= results.length} onClick={() => setPage(page + 1)}>{t.next}</button>
          </>}
          <button type="button" className={quiet} onClick={() => { setQuery(""); setPage(0); setBrowse(false); }}>{t.short}</button>
        </div>
      ) : <button type="button" className={quiet + " mt-2"} onClick={() => setBrowse(true)}>{t.browse} {references.length.toLocaleString(language)}{language === "en" && " verses"}</button>}
    </section>
  );
}

export function Collection(props: Props) {
  const { id, references } = props;
  const [language] = useGuideLanguage();
  const t = memoryLabels(language);
  const { state, catalogue, today, marks, ordered, due, change: update } = useReviews(references);
  const [changed, setChanged] = useState(false);
  const [limit, setLimit] = useState(5);
  const current = marks.get(id);
  const next = due.find(item => item.id !== id);
  const change = (action: Action) => setChanged(!update(catalogue, id, action, current));

  return (
    <aside aria-label={t.saved} className="min-w-0 space-y-5">
      <section id="saved" tabIndex={-1} aria-labelledby="saved-title" className="ga-surface min-w-0 scroll-mt-24 rounded-2xl p-4 @lg:p-5">
        <h2 className={heading} id="saved-title">{t.saved}</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
          {t.local}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <strong dir="ltr" lang="en">{catalogue.get(id)}</strong>
          <button type="button" disabled={!state} onClick={() => change(current ? "remove" : "save")}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/45 bg-[var(--teal-glow)] px-3 py-2 text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-60">
            {current ? t.unsave : t.save}
          </button>
        </div>
        {current && (
          <fieldset className="mt-3 min-w-0">
            <legend className="text-sm font-bold">{t.how}</legend>
            <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">{t.when}</p>
            <div className="mt-2 space-y-1.5">
              {ratings.map(rating => {
                const days = nextDelay(current.days, rating);
                return <button key={rating} type="button" onClick={() => change(rating)} className={row + " w-full flex-wrap justify-between text-start"}>
                  {t[rating]} <span className="text-[var(--teal)]">{days === 1 ? t.tomorrow : language === "en" ? "In " + days + " days" : days.toLocaleString(language) + " " + t.days}</span>
                </button>;
              })}
            </div>
          </fieldset>
        )}
        <div role="status" aria-atomic="true" className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
          {current && <p className="text-[var(--teal)]">{dueDate(current) <= today ? t.ready : <>{t.review} · <Day day={dueDate(current)} language={language} /></>}</p>}
          {state && <p>{!marks.size ? t.empty : language === "en" ? marks.size + " saved · " + due.length + " ready to revisit" :
            <>{t.saved} {marks.size.toLocaleString(language)} · {t.ready} {due.length.toLocaleString(language)}</>}</p>}
        </div>
        {changed && <p role="alert" className="mt-2 text-sm text-[var(--coral)]">{t.changed}</p>}
        {state?.temporary && <p role="alert" className="mt-2 text-sm text-[var(--coral)]">{t.temporary}</p>}
        {next && <Link className={quiet + " mt-2 inline-flex items-center gap-1"} prefetch={false}
          href={practiceLink(next.id, language)}>{t.due} {t.arrow}</Link>}
        {ordered.length > 0 && <ul className="mt-3 space-y-2">
          {ordered.slice(0, limit).map(item =>
            <li key={item.id}>
              <Link className={row + " flex-wrap justify-between"} href={practiceLink(item.id, language)}
                aria-current={item.id === id ? "page" : undefined} prefetch={false}>
                <bdi lang="en" dir="ltr">{catalogue.get(item.id)}</bdi>
                <span className="text-xs font-medium text-[var(--text-secondary)]">{item.due <= today ? t.ready : <Day day={item.due} language={language} />}</span>
              </Link>
            </li>)}
        </ul>}
        {ordered.length > limit && <button type="button" className={quiet} onClick={() => setLimit(limit + 10)}>{t.more}</button>}
      </section>
      <Finder {...props} />
    </aside>
  );
}
