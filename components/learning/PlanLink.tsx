"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useReading } from "@/components/learn/ReadingProvider";
import { planProgress, planReviewLink, planWindow, readLength, subscribeToPace } from "@/lib/learning/plan";
import { DraftCount } from "@/components/study/DraftCount";
import { pathPreview } from "@/lib/learning/preview";
import type { planDays } from "@/lib/learning/overview";
import { SuggestedReading } from "./DailyPractice";
import { afterPlan, type PlanReading, type Track } from "@/lib/learning/dashboard";
import type { PracticePath } from "@/lib/learn/practice-progress";

export function PlanLink({ plans, tracks, outside, journeys = [], compact = false }: {
  journeys?: PracticePath[];
  plans: typeof planDays; tracks: Track[]; outside: PlanReading[]; compact?: boolean;
}) {
  const { state, ready, busy } = useReading();
  const preview = useSyncExternalStore(pathPreview.subscribe, pathPreview.read, () => null);
  const savedDays = useSyncExternalStore(subscribeToPace, readLength, () => 7 as const);
  const saved = plans.find(item => item.id === state.focus) ?? plans[0];
  const plan = plans.find(item => item.id === preview?.focus) ?? saved;
  const days = preview?.days ?? savedDays;
  const temporary = saved !== plan || days !== savedDays;
  const progress = planProgress(plan.sessions.slice(0, days).map(item => item.id), state.completed);
  const showPlan = ready && (progress.done > 0 || days > 7 || temporary);
  const day = progress.next === -1 ? null : plan.sessions[progress.next];
  const { start, end, week } = planWindow(days, day ? progress.next : days - 1);
  const marks = progress.marks.slice(start, end);
  const next = ready && !day && afterPlan(plan, days, state.completed, journeys);
  const revision = ready && plan.sessions.some(item => state.saved.includes(item.id) || state.completed.includes(item.id));
  const savedReading = ready && plan.sessions.slice(0, days).findIndex((item, index) =>
    index !== progress.next && !progress.marks[index] && state.saved.includes(item.id));
  const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline-offset-4 hover:underline";
  const action = "mt-3 inline-flex min-h-12 items-center rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)]";
  return <>
    {showPlan && <div>
      <div role="status">
        <p className="text-sm font-bold text-[var(--teal)]">
          {temporary && "Preview · "}{plan.label} · {progress.done} of {days} complete
        </p>
        <h3 className="mt-1 text-lg font-bold text-[var(--cream)]">{day ? day.title : "Plan complete"}</h3>
        {day && <p className="text-sm">Day {progress.next + 1} · {day.passage}</p>}
      </div>
      {day ? <Link href={{ pathname: "/learn/plan", query: temporary ? { plan: plan.id, days } : { resume: "1" }, hash: "plan-day" }}
        className={action} prefetch={false} aria-disabled={busy} onNavigate={event => {
          if (busy) return event.preventDefault();
          if (preview?.reading) pathPreview.update({ reading: undefined });
        }}>Continue my plan →</Link>
        : <Link className={action} href={planReviewLink(plan.id, days, days - 1)} prefetch={false}>Review my plan →</Link>}
      <div className="mt-4 rounded-xl border border-white/15 bg-black/10 p-3">
        <p className="flex flex-wrap justify-between gap-x-2 text-sm">
          <strong>Week {week + 1}</strong>
          <span>{marks.filter(Boolean).length} of {marks.length} readings</span>
        </p>
        <ol aria-label="Plan days this week" className="mt-2 flex flex-wrap gap-1">
          {marks.map((done, offset) => {
            const index = start + offset;
            const current = progress.next === index;
            const label = done ? "complete" : current ? "next reading" : "unfinished";
            return <li key={index} className="max-w-14 min-w-8 flex-1">
              <Link prefetch={false} aria-current={current ? "step" : undefined}
                aria-label={`Day ${index + 1}, ${plan.sessions[index].passage}, ${label}`}
                href={{ pathname: "/learn/plan", query: { plan: plan.id, days, day: index + 1 }, hash: "plan-day" }}
                className={"flex min-h-11 flex-col items-center justify-center rounded-lg border text-sm font-bold hover:underline " +
                  (current ? "border-[var(--accent-hover)] text-[var(--accent-hover)]" :
                    done ? "border-transparent bg-[var(--teal-glow)] text-[var(--teal)]" : "border-white/20")}>
                {index + 1}<span aria-hidden="true" className="text-xs leading-4">{done ? "✓" : current ? "↑" : "○"}</span>
              </Link>
            </li>;
          })}
        </ol>
        {day && <Link className={link} prefetch={false} href={planReviewLink(plan.id, days, end - 1)}>
          Week {week + 1} review · Day {end} →
        </Link>}
        {next && <><p className="mt-3 text-sm">You finished all {days} readings. A next step for you</p>
          <Link className={link} href={next.href} prefetch={false}>{next.title} →</Link></>}
      </div>
      {typeof savedReading === "number" && savedReading >= 0 && <Link className={link} prefetch={false}
        href={{ pathname: "/learn/plan", query: { plan: plan.id, days, day: savedReading + 1 }, hash: "plan-day" }}>
        Saved for later · Day {savedReading + 1} · {plan.sessions[savedReading].passage} →
      </Link>}
      {temporary && <div className="mt-2 text-sm text-[var(--text-secondary)]">
        Saved plan · {saved.label} · {savedDays} days
        <button className={link + " block"} type="button" disabled={busy} onClick={() => pathPreview.clearReading()}>
          Return to my saved plan
        </button>
      </div>}
    </div>}
    <SuggestedReading tracks={tracks} outside={outside} compact={compact} skipPrimary={showPlan} />
    <div className="mt-2 flex flex-wrap gap-x-5 border-t border-white/15 pt-1">
      <Link href={{ pathname: "/learn/plan" }} prefetch={false} className={link}>
        {showPlan ? "View or change my plan" : "Choose a 7, 14 or 30-day plan"} →
      </Link>
      <Link href={{ pathname: "/learn/quiz" }} prefetch={false} className={link}>
        {revision ? "Revise my readings" : "Chapter quiz"} →
      </Link>
      <Link href="/study-tools#sheet" prefetch={false} className={link + " gap-2"}>
        My study sheets <DraftCount /> →
      </Link>
    </div>
  </>;
}
