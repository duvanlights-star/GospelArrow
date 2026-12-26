"use client";

import Link from "next/link";
import { useReading } from "@/components/learn/ReadingProvider";
import type { planHref } from "@/lib/learn/reading-schedule";

const storageLabels = {
  guest: "Saved in this browser",
  account: "Saved to your account",
  session: "Kept only until you leave this section",
};

const toggleStyle = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 transition-colors hover:bg-white/5 aria-pressed:border-[var(--accent)]/50 aria-pressed:bg-[var(--accent-glow)] aria-pressed:text-[var(--accent-hover)] aria-disabled:cursor-wait @sm:px-3";

function Check() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 shrink-0">
      <path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ReadingStatus({ announce = false, errorsOnly = false }: { announce?: boolean; errorsOnly?: boolean }) {
  const { ready, busy, scope, error, retry } = useReading();
  if (errorsOnly && !error) return null;
  const status = !ready ? "Loading library…" : busy ? "Saving…" : storageLabels[scope];
  return (
    <div className="flex flex-wrap items-center gap-x-3 text-xs leading-5 font-normal text-[var(--text-secondary)]">
      <span role={announce ? "status" : undefined} className={error ? "text-[var(--coral)]" : undefined}>{error || status}</span>
      {error && scope === "account" && (
        <button type="button" onClick={retry} disabled={busy} className="min-h-11 text-[var(--accent-hover)] underline underline-offset-4 hover:text-white">
          Reload library
        </button>
      )}
    </div>
  );
}

export function ReadingControls({ id }: { id: string }) {
  const { state, ready, busy, toggleSaved, setLargeText } = useReading();
  const saved = state.saved.includes(id);
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <div role="group" aria-label="Reading controls" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] @sm:text-sm">
        <button
          type="button"
          className={toggleStyle}
          aria-pressed={saved}
          title={saved ? "Remove from My library" : "Save to My library"}
          disabled={!ready}
          aria-disabled={!ready || busy}
          onClick={() => { if (!busy) toggleSaved(id); }}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill={saved ? "currentColor" : "none"} className="size-4 shrink-0">
            <path d="M4.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 15.5 4v13.5L10 14l-5.5 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          {saved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          className={toggleStyle}
          aria-pressed={state.largeText}
          disabled={!ready}
          aria-disabled={!ready || busy}
          onClick={() => { if (!busy) setLargeText(!state.largeText); }}
        >
          <span aria-hidden="true" className="font-serif text-lg leading-none">Aa</span>
          Larger text
        </button>
        <Link href="/learn?section=library" className="inline-flex min-h-11 items-center px-1 text-[var(--accent-hover)] underline-offset-4 hover:underline">
          My library
        </Link>
      </div>
      <ReadingStatus announce />
    </div>
  );
}

export function ReadingCompletion({ id }: { id: string }) {
  const { state, ready, busy, toggleCompleted } = useReading();
  const completed = state.completed.includes(id);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-semibold">
      <button
        type="button"
        disabled={!ready}
        aria-disabled={!ready || busy}
        onClick={() => { if (!busy) toggleCompleted(id); }}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-[var(--teal)] hover:border-[var(--teal)] aria-disabled:cursor-wait"
      >
        {completed ? (
          <><Check /> Completed <span className="ml-1 border-l border-current/40 pl-3 underline underline-offset-2">Undo</span></>
        ) : (
          <><span aria-hidden="true" className="size-4 rounded-full border border-current" /> Mark complete</>
        )}
      </button>
      <ReadingStatus />
    </div>
  );
}

export function ReadingCheck({ id }: { id: string }) {
  const { ready, state } = useReading();
  if (!ready || !state.completed.includes(id)) return null;
  return (
    <span className="shrink-0 text-[var(--teal)]">
      <Check />
      <span className="sr-only"> Completed</span>
    </span>
  );
}

export function ReadingProgress({ ids, label, unit }: { ids: string[]; label: string; unit: "day" | "chapter" }) {
  const { ready, state, error } = useReading();
  if (!ready && error) return <span className="text-xs text-[var(--text-secondary)]">Progress unavailable</span>;
  const count = ids.filter(id => state.completed.includes(id)).length;
  const summary = ready ? `${count} of ${ids.length} ${unit}${ids.length === 1 ? "" : "s"} complete` : "Loading progress…";
  return (
    <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
      <span aria-hidden="true">{summary}</span>
      <progress
        aria-label={`${label} progress`}
        aria-valuetext={summary}
        value={ready ? count : undefined}
        max={ids.length}
        className="h-1.5 min-w-12 flex-1 appearance-none overflow-hidden rounded-full bg-white/10 [&::-moz-progress-bar]:bg-[var(--teal)] [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-[var(--teal)]"
      />
    </div>
  );
}

type PlanLinkProps = { title: string; ids: string[]; start: ReturnType<typeof planHref>; compact?: boolean };

export function PlanLink({ title, ids, start, compact }: PlanLinkProps) {
  const { ready, state } = useReading();
  const firstUnread = ids.findIndex(id => !state.completed.includes(id));
  const finished = ready && firstUnread === -1;
  const resume = ready && !finished && ids.some(id => state.completed.includes(id));
  const day = resume ? firstUnread + 1 : 1;
  const href = { ...start, query: { ...start.query, day } };

  if (compact) {
    return (
      <Link href={href} className="flex min-h-12 items-center justify-between gap-3 border-t border-white/10 text-sm font-semibold text-[var(--accent-hover)] hover:text-white">
        {title}
        <span className="text-xs text-[var(--text-secondary)]">
          {finished ? "Read again" : resume ? `Day ${day}` : `${ids.length} days`} <span aria-hidden="true">→</span>
        </span>
      </Link>
    );
  }

  return (
    <>
      <ReadingProgress ids={ids} label={title} unit="day" />
      <Link href={href} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[var(--accent-hover)] px-4 py-3 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)]">
        {resume ? <>Resume at day {day}<span className="sr-only"> of {title}</span></> : finished ? `Read ${title} again` : `Start ${title}`}
        <span aria-hidden="true" className="ml-3">→</span>
      </Link>
    </>
  );
}
