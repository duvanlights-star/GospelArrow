"use client";

import Link from "next/link";
import { goldButton, textLink } from "@/components/learn/PracticeControls";
import { ReadingCompletion } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { journeyCatalogue, journeyHref, journeyPath, journeys } from "@/lib/learn/journeys";
import { pathProgress, type PracticePath } from "@/lib/learn/practice-progress";

function JourneyProgress({ path }: { path: PracticePath }) {
  const { ready, state, error } = useReading();
  const { count } = pathProgress(path, state.completed);
  const summary = ready ? `${count} of ${path.ids.length} stages complete`
    : error ? "Progress unavailable" : `${path.ids.length} stages`;
  return (
    <div className="flex items-center gap-3 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
      <progress
        aria-label={`${path.title} progress`}
        aria-valuetext={summary}
        max={path.ids.length}
        value={ready ? count : undefined}
        className="h-1.5 min-w-10 flex-1 appearance-none overflow-hidden rounded-full bg-white/10 [&::-moz-progress-bar]:bg-[var(--teal)] [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-[var(--teal)]"
      />
      <span aria-hidden="true">{summary}</span>
    </div>
  );
}

export function JourneyLink({ path, compact = false }: { path: PracticePath; compact?: boolean }) {
  const { ready, state } = useReading();
  const { count, next, finished } = pathProgress(path, state.completed);
  const label = !ready || !count ? "Start journey" : finished ? "Revisit journey" : `Resume at stage ${next}`;
  return (
    <div className="mt-auto">
      <JourneyProgress path={path} />
      <Link prefetch={false} href={{ ...journeyHref(path.slug, ready && next ? next : 1), hash: ready && count ? "journey-stage" : undefined }}
        className={compact ? textLink : `${goldButton} mt-4 w-full`}>
        {label}<span className="sr-only"> · {path.title}</span><span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

export function JourneyLibrary() {
  const { state, ready } = useReading();
  const started = journeys.map(journeyPath).filter(path => ready && path.ids.some(id => state.completed.includes(id)));
  return (
    <section className="border-t border-white/10 pt-5">
      <h2 className="ga-display text-2xl text-[var(--cream)]">Spiritual growth journeys</h2>
      {started.length === 0 && (
        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Mark a stage complete to pick up your journey here.</p>
      )}
      {started.map(path => (
        <div key={path.slug} className="mt-4">
          <h3 className="mb-2 font-semibold">{path.title}</h3>
          <JourneyLink path={path} compact />
        </div>
      ))}
      <Link href={journeyCatalogue} className={textLink}>All journeys <span aria-hidden="true">→</span></Link>
    </section>
  );
}

type StageProps = { path: PracticePath; stage: number };

export function JourneyStageIndex({ path, stage, titles }: StageProps & { titles: string[] }) {
  const { ready, state } = useReading();
  return (
    <nav aria-label="Journey stages" className="ga-surface min-w-0 rounded-2xl p-4 @4xl:sticky @4xl:top-24 @4xl:col-start-2 @4xl:row-start-1 @4xl:p-5">
      <JourneyProgress path={path} />
      <ol className="mt-3 grid grid-cols-5 gap-1 @4xl:grid-cols-1">
        {path.ids.map((id, i) => {
          const done = ready && state.completed.includes(id);
          return (
            <li key={id}>
              <Link
                prefetch={false}
                href={{ ...journeyHref(path.slug, i + 1), hash: "journey-stage" }}
                aria-current={stage === i + 1 ? "step" : undefined}
                aria-label={`Stage ${i + 1} · ${titles[i]}${done ? " · completed" : ""}`}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-transparent text-sm font-semibold text-[var(--text-secondary)] hover:bg-white/5 aria-[current=step]:border-[var(--accent)]/50 aria-[current=step]:bg-[var(--accent-glow)] aria-[current=step]:text-[var(--accent-hover)] @4xl:justify-start @4xl:p-2"
              >
                <span className="tabular-nums">{i + 1}</span>
                <span className="hidden @4xl:block">{titles[i]}</span>
                {done && <span aria-hidden="true" className="text-[var(--teal)] @4xl:ml-auto">✓</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function JourneyStageActions({ path, stage, closing }: StageProps & { closing: string }) {
  const { state, ready } = useReading();
  const { finished, next } = pathProgress(path, state.completed);
  const last = stage === path.ids.length;
  const returnToGap = ready && last && next > 0 && next < stage;
  return (
    <div className="mt-6">
      <ReadingCompletion id={path.ids[stage - 1]} />
      <div role="status">
        {ready && finished && (
          <p className="mt-4 rounded-xl bg-[var(--teal-glow)] p-4 leading-7">
            <strong className="block text-[var(--teal)]">Journey complete</strong>{closing}
          </p>
        )}
      </div>
      <nav aria-label="Previous and next stages" className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        {stage > 1 && <Link className={textLink} rel="prev" href={{ ...journeyHref(path.slug, stage - 1), hash: "journey-stage" }}>← Previous stage</Link>}
        {!last ? (
          <Link className={`${goldButton} ml-auto`} rel="next" href={{ ...journeyHref(path.slug, stage + 1), hash: "journey-stage" }}>Next stage →</Link>
        ) : returnToGap ? (
          <Link className={goldButton} href={{ ...journeyHref(path.slug, next), hash: "journey-stage" }}>Return to stage {next} →</Link>
        ) : (
          <Link className={goldButton} href={journeyCatalogue}>All journeys →</Link>
        )}
      </nav>
    </div>
  );
}
