"use client";

import { useRef, useState } from "react";
import type { PassageStudy } from "@/lib/explore/checks";

type Props = { study: PassageStudy; reference: string; onReview: () => void };

export function UnderstandingCheck({ study, reference, onReview }: Props) {
  const [picked, setPicked] = useState<number>();
  const [checked, setChecked] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const correct = picked === study.answer;
  return <section id="understanding" tabIndex={-1} aria-labelledby="check-title"
    className="ga-surface mt-6 scroll-mt-24 rounded-2xl p-5 @xl:p-7">
    <p className="text-sm font-bold text-[var(--teal)]">Optional · {reference}</p>
    <h2 id="check-title" className="ga-display mt-1 text-3xl text-[var(--cream)]">Check your understanding</h2>
    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Look back at the reading as often as you like. Your answer stays on this page.</p>
    <fieldset className="mt-5 min-w-0">
      <legend className="mb-3 text-lg font-bold">{study.question}</legend>
      <div className="grid gap-2 @3xl:grid-cols-3">
        {study.choices.map((choice, i) => <label key={choice} className={
          "flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-3 leading-6 " +
          (picked === i ? "border-[var(--teal)] bg-[var(--teal-glow)]" : "border-[var(--border-subtle)] hover:bg-white/5")}>
          <input ref={i === 0 ? first : undefined} type="radio" name="passage-answer" autoComplete="off"
            className="mt-0.5 size-5 shrink-0 accent-[var(--teal)]" checked={picked === i}
            onChange={() => { setPicked(i); setChecked(false); }} />
          {choice}
        </label>)}
      </div>
    </fieldset>
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" className="min-h-11 rounded-xl bg-[var(--accent)] px-5 font-bold text-black hover:bg-[var(--accent-hover)] disabled:opacity-60"
        disabled={picked === undefined} onClick={() => {
          if (!checked) return setChecked(true);
          setPicked(undefined);
          setChecked(false);
          first.current?.focus();
        }}>{checked ? "Try again" : "Check answer"}</button>
      <a href="#selected-passage" className="inline-flex min-h-11 items-center px-2 font-semibold text-[var(--teal)] underline underline-offset-4">Back to the passage</a>
    </div>
    <div role="status" aria-atomic="true">
      {checked && <div className="mt-4 max-w-3xl border-l-2 border-[var(--teal)] pl-4 leading-7">
        <p className="font-bold text-[var(--cream)]">{correct ? "That’s right." : "Take another look."} {study.choices[study.answer]}.</p>
        <p className="mt-1 text-[var(--text-secondary)]">{study.explanation}</p>
      </div>}
    </div>
    {checked && <button type="button" onClick={onReview} className="mt-1 min-h-11 font-bold text-[var(--teal)] underline underline-offset-4">
      Read verse {study.evidence} in context ↑
    </button>}
  </section>;
}
