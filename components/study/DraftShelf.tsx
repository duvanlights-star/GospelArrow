"use client";

import { useState } from "react";
import { languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { draftLabels } from "@/lib/study/draft-labels";
import { filterDrafts, type NamedDraft } from "@/lib/study/draft-library";

const field = "ga-control mt-1 block min-h-11 w-full min-w-0 max-w-full rounded-xl px-3 text-base font-normal";
const quiet = "min-h-11 px-1 text-start text-sm font-bold text-[var(--text-secondary)] underline underline-offset-4 disabled:opacity-60";

export function DraftShelf({ language, records, current, legacy, busy, onOpen, onRemove }: {
  language: GuideLanguage; records: NamedDraft[]; current?: string; legacy: boolean; busy: boolean;
  onOpen: (record: NamedDraft | null) => void; onRemove: (record: NamedDraft | null) => void;
}) {
  const t = draftLabels(language);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const matches = filterDrafts(records, query, filter);
  const earlier = legacy && !filter && !query.trim();
  const results = matches.length + Number(earlier);
  const total = records.length + Number(legacy);

  function row(record: NamedDraft | null) {
    const data = record?.content;
    const id = record?.id ?? "earlier";
    const title = data?.name ?? t.legacy;
    return <li key={id} className="min-w-0 rounded-xl border border-white/15 bg-black/10 px-4 pt-3 pb-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h4 className="text-base font-bold text-[var(--cream)]"><bdi>{title}</bdi></h4>
        {current === id && <span className="text-xs font-bold text-[var(--accent-hover)]">{t.current}</span>}
      </div>
      {data && <p className="mt-1 flex flex-wrap gap-x-2 text-sm leading-6 text-[var(--text-secondary)]">
        <bdi lang={data.language} dir={languages[data.language].dir}>{languages[data.language].name}</bdi>
        <bdi lang="en" dir="ltr">{data.left} · {data.right}</bdi>
        {data.focus && <bdi className="text-[var(--teal)]" lang="en" dir="ltr">{data.focus.verse}</bdi>}
      </p>}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <button type="button" disabled={busy} onClick={() => onOpen(record)} aria-label={t.restore + " · " + title}
          className="min-h-11 rounded-xl border border-[var(--teal)]/45 bg-[var(--teal-glow)] px-3 py-2 text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-60">
          {t.restore}
        </button>
        <button type="button" disabled={busy} className={quiet} aria-label={t.remove + " · " + title}
          onClick={() => onRemove(record)}>{t.remove}</button>
      </div>
    </li>;
  }

  return <section aria-labelledby="browser-drafts-title" className="mt-3 min-w-0 border-t border-white/15 pt-4">
    <h3 id="browser-drafts-title" className="ga-display text-2xl text-[var(--cream)]">{t.library}</h3>
    <div className="mt-3 grid items-end gap-3 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <label className="min-w-0 text-sm font-bold">{t.search}
        <input type="search" dir="auto" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={120}
          className={field} value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <label className="min-w-0 text-sm font-bold">{t.language}
        <select className={field} value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">{t.all}</option>
          {localeIds.map(code => <option key={code} value={code} lang={code} dir={languages[code].dir}>{languages[code].name}</option>)}
        </select>
      </label>
    </div>
    <div className="my-1 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
      <p role="status" aria-atomic="true" className="text-sm text-[var(--teal)]">{results
        ? <bdi dir="ltr">{results.toLocaleString(language)} / {total.toLocaleString(language)}</bdi> : t.none}</p>
      {(query || filter) && <button type="button" className={quiet} onClick={() => { setQuery(""); setFilter(""); }}>{t.clear}</button>}
    </div>
    <ul className="grid min-w-0 gap-3 @3xl:grid-cols-2">{matches.map(row)}{earlier && row(null)}</ul>
  </section>;
}
