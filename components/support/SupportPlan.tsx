"use client";

import { useState } from "react";
import { consent, days, lengths, rotation, safeguarding, type Brief } from "@/lib/support/rotation";

const select = "ga-control mt-1 block min-h-12 w-full min-w-0 max-w-full cursor-pointer px-2 py-2 text-base font-normal text-[var(--text-primary)]";

export function SupportPlan({ brief, organiser }: { brief: Brief; organiser: boolean }) {
  const [weeks, setWeeks] = useState(organiser ? "4" : "1");
  const [day, setDay] = useState(days[0]);
  const [paired, setPaired] = useState(organiser);
  const plan = rotation(brief, weeks, day, paired);
  return (
    <section id="support-plan" aria-labelledby="plan-title" className="ga-surface scroll-mt-24 rounded-2xl p-4 @lg:p-6 @4xl:p-8">
      <div className="grid gap-6 @4xl:grid-cols-2 @5xl:gap-10">
        <div className="min-w-0">
          <h2 id="plan-title" className="ga-display text-3xl leading-tight text-[var(--cream)]">Support plan</h2>
          <p className="mt-2 leading-7 text-[var(--text-secondary)]">
            {organiser ? "Plan a single turn or a short rotation offline." : "Use this optional plan together or leave the organising to a trusted person."} {consent}
          </p>
          <div className="mt-5 grid gap-4 text-sm font-semibold text-[var(--teal)] @md:grid-cols-2">
            <label className="min-w-0 @md:col-span-2">How often
              <select className={select} value={weeks} onChange={event => setWeeks(event.target.value)}>
                {lengths.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="min-w-0">Day
              <select className={select} value={day} onChange={event => setDay(event.target.value)}>
                {days.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="min-w-0">Who helps
              <select className={select} value={paired ? "2" : "1"} onChange={event => setPaired(event.target.value === "2")}>
                <option value="1">One adult</option>
                <option value="2">Two adults</option>
              </select>
            </label>
          </div>
          <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">{plan.cover}</p>
        </div>
        <div className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 @lg:p-5">
          <h3 className="ga-display text-2xl leading-tight text-[var(--cream)]">{brief.task}</h3>
          <p role="status" className="mt-1 text-sm font-semibold leading-6 text-[var(--teal)]">{plan.summary}</p>
          <ol className="my-4 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
            {plan.turns.map(turn => (
              <li key={turn.label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
                <strong className="text-[var(--accent-hover)]">{turn.label}</strong>
                <span>{turn.lead}</span>
                {turn.backup && <span className="text-[var(--text-secondary)]">Backup · {turn.backup}</span>}
              </li>
            ))}
          </ol>
          <dl className="space-y-2 text-sm leading-6 text-[var(--text-secondary)]">
            {[["Prepare", brief.before], ["On the day", brief.action], ["Review", brief.review]].map(([label, content]) => (
              <div key={label}>
                <dt className="inline font-bold text-[var(--cream)]">{label} </dt>
                <dd className="inline">{content}</dd>
              </div>
            ))}
          </dl>
          <a download="gospelarrow-support-plan.txt" href={"data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + plan.text)}
            className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--accent)] px-3 py-2 text-center text-sm font-bold text-[var(--accent-hover)] hover:bg-[var(--accent-glow)]">
            <span aria-hidden="true" className="text-lg">↓</span> Download support plan (TXT)
          </a>
        </div>
      </div>
      <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-sm leading-6 text-[var(--text-secondary)]">{safeguarding}</p>
    </section>
  );
}
