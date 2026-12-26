"use client";

import Link from "next/link";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { reviewReadings, type PlanReviewData } from "@/lib/learning/plan-review";
import { ReflectionNotes } from "./ReflectionNotes";
import { ReviewReminder } from "./ReviewReminder";

const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export function PlanReview({ plan, origin }: { plan: PlanReviewData; origin: string }) {
  const { state, ready } = useReading();
  const { guides, selected, done, message } = reviewReadings(
    plan, ready ? state.completed : undefined, new URL(plan.href, origin).href,
  );
  return <article className="@container mx-auto max-w-[68rem] [overflow-wrap:anywhere]">
    <nav aria-label="Plan review options" className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
      <Link prefetch={false} href={plan.returnPath} className={link}>← Return to this plan · Day {plan.originDay ?? plan.first}</Link>
      <Link prefetch={false} href="/learn/review" className={link}>Weekly and monthly reviews →</Link>
    </nav>
    <header className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#163935] to-[#294733] p-5 text-[#fffaf0] @xl:p-7">
      <p className="text-sm font-bold text-[#ffdb81]">{plan.title} · {plan.days}-day plan</p>
      <h1 className="ga-display mt-2 text-4xl leading-tight @xl:text-5xl">Spiritual growth review</h1>
      <p className="mt-3 text-lg font-semibold">{plan.titleRange}</p>
      {plan.sections.length > 1 && <nav aria-label="Choose a plan week" className="mt-4 flex flex-wrap gap-2">
        {plan.sections.map(part => <Link key={part.href} href={part.href} prefetch={false}
          aria-current={part.href === plan.href ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 py-2 text-sm font-bold hover:bg-white/10 aria-[current=page]:bg-[#ffdb81] aria-[current=page]:text-[#201e0e]">
          {part.label}
        </Link>)}
      </nav>}
    </header>
    <div className="mt-6 grid items-start gap-7 @3xl:grid-cols-[1fr_1.15fr]">
      <section aria-labelledby="plan-readings" className="min-w-0 rounded-3xl border border-white/15 bg-white/[0.03] p-5 @xl:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <p className="text-sm font-bold text-[var(--accent-hover)]">{plan.theme}</p>
          <a className={link} href="#questions">Go to questions ↓</a>
        </div>
        <h2 id="plan-readings" className="ga-display mt-1 text-3xl text-[var(--cream)]">Your readings</h2>
        <div role="status" aria-atomic="true" className="mt-3">
          {ready && <>
            <p className="font-bold text-[var(--teal)]">{done} of {guides.length} marked complete</p>
            <p className="mt-1 leading-7">{message}</p>
          </>}
        </div>
        <ReadingStatus announce errorsOnly={ready} />
        <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">Marks come from My library and can include earlier reading. Open any day for the full passage.</p>
        <ol className="mt-4 divide-y divide-white/10">
          {plan.readings.map((item, index) => <li key={item.id}>
            <Link href={item.href} prefetch={false} className="flex min-h-12 items-center justify-between gap-3 rounded-sm py-3 hover:underline">
              <span>
                <span className="block font-bold text-[var(--cream)]">Day {item.day} · {item.title}</span>
                <span className="text-sm text-[var(--text-secondary)]">{item.passage}</span>
              </span>
              {guides[index].planReading?.marked
                ? <span className="shrink-0 text-sm font-semibold text-[var(--teal)]">✓ Complete</span>
                : <span aria-hidden="true" className="text-[var(--teal)]">→</span>}
            </Link>
          </li>)}
        </ol>
      </section>
      <div className="min-w-0">
        <ReflectionNotes guide={selected} choices={guides} />
        <ReviewReminder kind="plan" origin={origin} />
        <div className="mt-2 flex flex-wrap gap-x-5">
          <Link prefetch={false} href={plan.returnPath} className={link}>Back to day {plan.originDay ?? plan.first} →</Link>
          {plan.originDay && plan.originDay !== plan.first && <Link prefetch={false} href={plan.readings[0].href} className={link}>
            {plan.first === 29 ? "Start the closing days" : "Start this week"} · Day {plan.first}
          </Link>}
        </div>
      </div>
    </div>
  </article>;
}
