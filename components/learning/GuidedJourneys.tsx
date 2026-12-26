"use client";

import Link from "next/link";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { journeyCatalogue, journeyHref } from "@/lib/learn/journeys";
import { pathProgress, type PracticePath } from "@/lib/learn/practice-progress";

const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export function GuidedJourneys({ paths, compact = false }: { paths: PracticePath[]; compact?: boolean }) {
  const { ready, state, busy, toggleCompleted } = useReading();
  const journeys = paths.map(path => ({ path, ...pathProgress(path, ready ? state.completed : []) }));
  // Library marks are newest first. Resume the last unfinished journey that
  // the reader explicitly progressed, even if they skipped an earlier stage.
  const recent = ready && state.completed.find(id => journeys.some(item => !item.finished && item.path.ids.includes(id)));
  const shown = compact ? journeys.filter(item => recent && item.path.ids.includes(recent)) : journeys;
  return <section aria-labelledby="guided-journeys">
    <h2 tabIndex={-1} className="ga-display scroll-mt-32 text-2xl leading-tight text-[var(--cream)] @xl:text-3xl" id="guided-journeys">Guided journeys</h2>
    {!shown.length || !compact ? <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
      Explore peace, gratitude or hospitality in five stages at your own pace.
    </p> : null}
    <div className="divide-y divide-white/10">
      {shown.map(({ path, count, next, finished }) => <article key={path.slug} className="pt-4 pb-1">
        <h3 className="font-bold text-[var(--cream)]">{path.title}</h3>
        {ready && <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="flex min-w-20 flex-1 gap-1" aria-hidden="true">
            {path.ids.map(id => <span key={id} className={"h-1.5 flex-1 rounded-full " + (state.completed.includes(id) ? "bg-[var(--teal)]" : "bg-white/20")} />)}
          </div>
          <p role="status" className="text-xs leading-5 text-[var(--text-secondary)] tabular-nums">
            <span className="sr-only">{path.title} · </span>{count} of {path.ids.length} stages complete
          </p>
        </div>}
        <Link prefetch={false} href={journeyHref(path.slug, next || 1)} className={link}>
          {!ready ? "Open journey" : finished ? "Revisit journey" : count ? "Resume at stage " + next : "Start journey"}
          <span className="sr-only"> · {path.title}</span><span aria-hidden="true">&nbsp;→</span>
        </Link>
        {!compact && count > 0 && <details className="text-sm">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[var(--text-secondary)]">
            Review completed stages<span className="sr-only"> · {path.title}</span>
          </summary>
          <ul className="divide-y divide-white/10 rounded-xl bg-black/10 px-3">
            {path.ids.map((id, i) => state.completed.includes(id) && <li key={id} className="flex flex-wrap justify-between gap-x-3">
              <Link prefetch={false} href={journeyHref(path.slug, i + 1)} className={link}>
                Stage {i + 1}<span className="sr-only"> · {path.title}</span>
              </Link>
              <button type="button" aria-disabled={busy} onClick={event => {
                if (busy) return;
                // This row disappears on undo. Keep focus on the same journey.
                event.currentTarget.closest("article")?.querySelector("a")?.focus();
                toggleCompleted(id);
              }}
                className="min-h-11 font-semibold text-[var(--accent-hover)] underline underline-offset-4 aria-disabled:cursor-wait">
                Undo<span className="sr-only"> completion of stage {i + 1} · {path.title}</span>
              </button>
            </li>)}
          </ul>
        </details>}
      </article>)}
    </div>
    {!compact && <ReadingStatus errorsOnly />}
    <Link href={journeyCatalogue} className={link}>Browse all guided journeys →</Link>
  </section>;
}
