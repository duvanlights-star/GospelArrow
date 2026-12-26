"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useReading } from "@/components/learn/ReadingProvider";
import { planProgress } from "@/lib/learning/plan";
import { pathPreview } from "@/lib/learning/preview";
import type { planDays } from "@/lib/learning/overview";

export function PlanLink({ plans }: { plans: typeof planDays }) {
  const { state, ready } = useReading();
  const preview = useSyncExternalStore(pathPreview.subscribe, pathPreview.read, () => null);
  const plan = plans.find(item => item.id === (preview?.focus ?? state.focus));
  const progress = ready && plan ? planProgress(plan.ids, state.completed) : null;
  return <Link href="/learn/plan" prefetch={false}
    onNavigate={() => {
      // Re-enter at the first gap, even if a completed reading was open in this tab.
      if (preview?.reading) pathPreview.update({ reading: undefined });
    }}
    className="mt-2 flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/15 py-2 text-sm font-bold text-[var(--teal)] underline-offset-4 hover:underline">
    <span>My seven-day plan →</span>
    {progress && progress.done > 0 && <span className="text-[var(--cream)]">{progress.done} of 7 complete</span>}
  </Link>;
}
