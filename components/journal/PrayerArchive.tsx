import { useState } from "react";
import { BookIcon } from "@/components/ui/Icons";
import { findEntries, type Entry, type Filter } from "@/lib/journal/entries";

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

type Props = {
  entries: Entry[];
  current: string | null;
  busy: boolean;
  refresh?: () => void;
  open: (entry: Entry) => void;
};

export function PrayerArchive({ entries, current, busy, refresh, open }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(20);
  const results = findEntries(entries, query, filter);
  return (
    <aside aria-labelledby="archive-heading" className="ga-surface min-w-0 rounded-2xl p-4 sm:p-5">
      <header className="flex items-center justify-between gap-2">
        <h2 id="archive-heading" className="ga-display text-2xl text-[var(--cream)]">Your prayers</h2>
        {refresh && <button type="button" disabled={busy} onClick={refresh} className="min-h-11 px-2 text-sm font-semibold text-[var(--teal)] hover:underline disabled:opacity-60">Refresh</button>}
      </header>
      {entries.length === 0 ? (
        <div className="py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--teal-glow)] text-[var(--teal)]"><BookIcon className="h-7 w-7" /></div>
          <p className="mx-auto mt-4 max-w-xs text-sm leading-6 text-[var(--text-secondary)]">
            {refresh ? "Your saved prayers will appear here by date." : "Prayers you keep during this visit will appear here by date."}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-[2_1_10rem] text-sm font-semibold">
              Search
              <input type="search" autoComplete="off" autoCorrect="off" spellCheck={false} value={query} placeholder="Title or prayer"
                onChange={event => { setQuery(event.target.value); setLimit(20); }}
                className="ga-control mt-1.5 min-h-11 w-full px-3 text-base font-normal" />
            </label>
            <label className="min-w-0 flex-[1_1_7.5rem] text-sm font-semibold">
              Status
              <select value={filter} onChange={event => { setFilter(event.target.value as Filter); setLimit(20); }}
                className="ga-control mt-1.5 min-h-11 w-full px-2 text-base font-normal">
                <option value="all">All</option>
                <option value="ongoing">Ongoing</option>
                <option value="answered">Answered</option>
              </select>
            </label>
          </div>
          <p role="status" className="mt-4 text-xs text-[var(--text-secondary)]">
            {results.length ? results.length === 1 ? "1 prayer" : results.length + " prayers · Newest first" : "No prayers match your search and status."}
          </p>
          {!results.length && <button type="button" onClick={() => { setQuery(""); setFilter("all"); }}
            className="min-h-11 text-sm font-semibold text-[var(--teal)] hover:underline">Clear filters</button>}
          <ul className="mt-3 space-y-2">
            {results.slice(0, limit).map(entry => (
              <li key={entry.id}>
                <button type="button" aria-current={current === entry.id ? "true" : undefined} disabled={busy} onClick={() => open(entry)}
                  className="block w-full rounded-xl border border-white/10 bg-black/10 p-3 text-left transition-colors hover:border-white/30 disabled:opacity-60 aria-current:border-[var(--accent)]/70 aria-current:bg-[var(--accent-glow)]">
                  <span dir="auto" translate="no" className="line-clamp-2 font-semibold [overflow-wrap:anywhere]">{entry.title}</span>
                  <span className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-xs leading-5 text-[var(--text-secondary)]">
                    <time dateTime={entry.created_at}>{shortDate.format(new Date(entry.created_at))}</time>
                    <span className={entry.answered ? "text-[var(--teal)]" : "text-[var(--cream)]"}>{entry.answered ? "✓ Answered" : "Ongoing"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {results.length > limit && <button type="button" onClick={() => setLimit(value => value + 20)}
            className="mt-2 min-h-11 w-full text-sm font-semibold text-[var(--teal)] hover:underline">Show earlier prayers</button>}
        </>
      )}
    </aside>
  );
}
