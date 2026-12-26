"use client";

import Link from "next/link";
import { useReading } from "@/components/learn/ReadingProvider";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { challengeHref, pathProgress, quizHref, quizId, type PracticePath } from "@/lib/learn/practice-progress";

export const goldButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-hover)] px-5 py-3 text-center text-sm font-bold text-[#231e0d] transition-colors hover:bg-[var(--cream)] disabled:cursor-not-allowed disabled:opacity-50";
export const textLink = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";

export function PracticePreferences() {
  const { state, setLargeText, ready, busy } = useReading();
  return (
    <div className="flex flex-wrap items-center gap-x-4 text-sm">
      <button type="button" disabled={!ready || busy} aria-pressed={state.largeText} onClick={() => setLargeText(!state.largeText)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-[var(--text-secondary)] hover:bg-white/5 aria-pressed:bg-[var(--accent-glow)] aria-pressed:text-[var(--accent-hover)]">
        <span className="font-serif text-lg" aria-hidden="true">Aa</span> Larger text
      </button>
      <Link href="/learn?section=library" className={textLink}>My library</Link>
      <ReadingStatus errorsOnly />
    </div>
  );
}

export function PracticeCompletion({ id, label }: { id: string; label: "step" | "quiz" }) {
  const { state, ready, busy, toggleCompleted } = useReading();
  const complete = state.completed.includes(id);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button type="button" aria-pressed={complete} disabled={!ready} aria-disabled={!ready || busy}
        onClick={() => { if (!busy) toggleCompleted(id); }}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-[var(--teal)]">
        {complete ? <><span aria-hidden="true">✓</span> {label === "step" ? "Step" : "Quiz"} complete <span className="border-l border-current/30 pl-2 underline">Undo</span></>
          : <>Mark {label} complete</>}
      </button>
      <ReadingStatus announce />
    </div>
  );
}

function StepMeter({ path }: { path: PracticePath }) {
  const { state, ready } = useReading();
  const { count } = pathProgress(path, state.completed);
  return (
    <div className="flex items-center gap-3">
      <span className="flex flex-1 gap-1" aria-hidden="true">
        {path.ids.map(id => <span key={id} className={`h-1.5 flex-1 rounded-full ${ready && state.completed.includes(id) ? "bg-[var(--teal)]" : "bg-white/15"}`} />)}
      </span>
      <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">{ready ? `${count} of ${path.ids.length} steps` : `${path.ids.length} steps`}</span>
    </div>
  );
}

export function ChallengeLink({ path, compact = false }: { path: PracticePath; compact?: boolean }) {
  const { state, ready } = useReading();
  const { count, next, finished } = pathProgress(path, state.completed);
  const label = !ready || !count ? "Start challenge" : finished ? "Revisit challenge" : `Resume at step ${next}`;
  return (
    <div className="mt-auto">
      <StepMeter path={path} />
      <Link prefetch={false} href={challengeHref(path.slug, ready && next ? next : 1)}
        className={compact ? textLink : `${goldButton} mt-4 w-full`}>
        {label}<span className="sr-only"> · {path.title}</span><span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

export function QuizLink({ slug, title }: { slug: string; title: string }) {
  const { ready, state } = useReading();
  const complete = ready && state.completed.includes(quizId(slug));
  return (
    <div className="mt-auto">
      <p className="text-xs font-semibold text-[var(--teal)]">{complete ? "✓ Completed" : "Read each passage as you go"}</p>
      <Link href={quizHref(slug)} prefetch={false} className={`${goldButton} mt-4 w-full`}>
        {complete ? "Try again" : "Start quiz"}<span className="sr-only"> · {title}</span><span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

export function StepIndex({ path, titles, step }: { path: PracticePath; titles: string[]; step: number }) {
  const { state, ready } = useReading();
  return (
    <nav aria-label="Challenge steps" className="ga-surface min-w-0 rounded-2xl p-4 @lg:p-5">
      <StepMeter path={path} />
      <ol className="mt-4 grid grid-cols-5 gap-1 @4xl:grid-cols-1">
        {path.ids.map((id, i) => {
          const done = ready && state.completed.includes(id);
          return (
            <li key={id}>
              <Link prefetch={false} href={challengeHref(path.slug, i + 1)}
                aria-current={step === i + 1 ? "step" : undefined}
                aria-label={`Step ${i + 1} · ${titles[i]}${done ? " · completed" : ""}`}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-transparent text-sm font-semibold text-[var(--text-secondary)] hover:bg-white/5 aria-[current=step]:border-[var(--accent)]/50 aria-[current=step]:bg-[var(--accent-glow)] aria-[current=step]:text-[var(--accent-hover)] @4xl:justify-start @4xl:px-3 @4xl:py-2">
                <span className={done ? "text-[var(--teal)]" : ""}>{done ? "✓" : i + 1}</span>
                <span className="hidden @4xl:inline">{titles[i]}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function NextStep({ path, step }: { path: PracticePath; step: number }) {
  const { state, ready } = useReading();
  const { next, finished } = pathProgress(path, state.completed);
  const nextNumber = step < path.ids.length ? step + 1 : ready && next !== step ? next : 0;
  return (
    <div className="mt-5">
      <div role="status">
        {ready && finished && <p className="mb-3 rounded-xl bg-[var(--teal-glow)] px-4 py-3 font-semibold text-[var(--teal)]">You’ve completed all {path.ids.length} steps. Which practice would you like to keep?</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {step > 1 && <Link className={textLink} href={challengeHref(path.slug, step - 1)}>← Previous step</Link>}
        {nextNumber ? <Link className={goldButton} href={challengeHref(path.slug, nextNumber)}>
          {nextNumber > step ? "Next step" : `Return to step ${nextNumber}`} <span aria-hidden="true">→</span>
        </Link> : <Link className={goldButton} href={quizHref(path.slug)}>Try the related quiz <span aria-hidden="true">→</span></Link>}
      </div>
    </div>
  );
}

export function LibraryPractice({ challenges, quizzes }: { challenges: PracticePath[]; quizzes: { title: string; slug: string }[] }) {
  const { state, busy, toggleCompleted } = useReading();
  const started = challenges.filter(path => path.ids.some(id => state.completed.includes(id)));
  const taken = quizzes.filter(quiz => state.completed.includes(quizId(quiz.slug)));
  return (
    <section className="border-t border-white/10 pt-5">
      <h2 className="ga-display text-2xl text-[var(--cream)]">Quizzes and challenges</h2>
      {!taken.length && !started.length && <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Mark a quiz or challenge step complete to see it here. Your answers and scores stay on the quiz page.</p>}
      {started.map(path => <div key={path.slug} className="mt-4">
        <h3 className="mb-2 font-semibold">{path.title}</h3>
        <ChallengeLink path={path} compact />
      </div>)}
      {taken.map(quiz => <div key={quiz.slug} className="flex items-center justify-between gap-4">
        <Link className={textLink} href={quizHref(quiz.slug)}><span className="text-[var(--teal)]" aria-hidden="true">✓</span> {quiz.title} quiz</Link>
        <button type="button" disabled={busy} onClick={() => toggleCompleted(quizId(quiz.slug))} className="min-h-11 text-sm font-semibold underline">
          Undo<span className="sr-only"> completion of {quiz.title} quiz</span>
        </button>
      </div>)}
      <div className="mt-2 flex flex-wrap gap-x-6">
        <Link className={textLink} href="/learn?section=quizzes">All quizzes →</Link>
        <Link className={textLink} href="/learn?section=challenges">All challenges →</Link>
      </div>
    </section>
  );
}
