"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useReading } from "@/components/learn/ReadingProvider";
import { planProgress, planReviewLink, readLength, subscribeToPace } from "@/lib/learning/plan";
import { pathPreview } from "@/lib/learning/preview";
import type { planDays } from "@/lib/learning/overview";
import { SuggestedReading } from "./DailyPractice";
import type { PlanReading, Track } from "@/lib/learning/dashboard";

export function PlanLink({ plans, tracks, outside, compact = false }: {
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
  const day = plan.sessions[progress.next];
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
      {temporary && <div className="mt-2 text-sm text-[var(--text-secondary)]">
        Saved plan · {saved.label} · {savedDays} days
        <button className={link + " block"} type="button" disabled={busy} onClick={() => pathPreview.clearReading()}>
          Return to my saved plan
        </button>
      </div>}
    </div>}
    <SuggestedReading tracks={tracks} outside={outside} compact={compact} skipPrimary={showPlan} />
    <Link href={{ pathname: "/learn/plan" }} prefetch={false} className={link + " mt-2 border-t border-white/15 py-2"}>
      {showPlan ? "View or change my plan" : "Choose a 7, 14 or 30-day plan"} →
    </Link>
  </>;
}
