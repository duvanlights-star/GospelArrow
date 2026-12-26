"use client";

import { useRef, useState } from "react";
import { DraftGuard } from "./DraftGuard";
import { reflectionText, promptLabels, type ReflectionGuide } from "@/lib/learning/reflections";

const button = "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 px-4 py-2 text-sm font-bold text-[var(--cream)] hover:bg-white/10 disabled:opacity-50";

export function ReflectionNotes({ guide }: { guide: ReflectionGuide }) {
  const blank = () => guide.prompts.map(() => "");
  const [notes, setNotes] = useState<string[]>(blank);
  const [previousStep, setPreviousStep] = useState("");
  const stages = promptLabels(guide);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  const [cleared, setCleared] = useState(false);
  const restoreClear = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextStep = useRef<HTMLTextAreaElement>(null);
  const { review } = guide;
  const last = guide.prompts.length - 1;
  const filled = previousStep.length > 0 || notes.some(value => value.length > 0);
  const canSuggest = !notes[last];

  function edited() {
    setCleared(false);
    setConfirm(false);
  }

  function fillStep(text: string) {
    if (!text.trim() || !canSuggest) return;
    setNotes(previous => previous[last] ? previous : previous.map((entry, i) => i === last ? text.trim() : entry));
    edited();
    nextStep.current?.focus();
  }

  function cancelClear() {
    restoreClear.current = true;
    setConfirm(false);
  }

  function clear() {
    setNotes(blank());
    setPreviousStep("");
    setError(false);
    setConfirm(false);
  }

  function download() {
    setError(false);
    try {
      const file = new Blob(["\uFEFF", reflectionText(guide, notes, previousStep)], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = guide.review ? "growth-review-" + guide.review.period + ".txt" : "weekly-reflection.txt";
      try {
        document.body.append(anchor);
        anchor.click();
      } finally {
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch { setError(true); }
  }

  return <section aria-labelledby="questions" className="min-w-0">
    {filled && <DraftGuard clear={clear} download={download} error={error} />}
    <h2 ref={heading} id="questions" tabIndex={-1} className="ga-display scroll-mt-24 text-3xl text-[var(--cream)]">A moment to reflect</h2>
    <p role="status" className="sr-only">{cleared ? "Notes cleared." : ""}</p>
    <p id="notes-help" className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
      Think quietly or write below. Every question is optional. Your notes stay on this page and disappear when you leave or reload. Leave out names and private details.
    </p>
    {guide.prompts.map((prompt, index) => <div key={prompt} className="mt-6">
      <label className="block leading-7" htmlFor={"reflection-" + index}>
        <span className="mb-1 block text-sm font-bold text-[var(--teal)]">{index + 1} · {stages[index]}</span>
        {prompt}
      </label>
      {review && index === last && <div className="mt-3 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6">
        <p className="font-bold text-[var(--accent-hover)]">An optional activity · {guide.passage}</p>
        <p>{review.activity}</p>
        <button type="button" className={button} disabled={!canSuggest} onClick={() => fillStep(review.activity)}>Use this idea</button>
        <details className="border-t border-white/10">
          <summary className="min-h-11 cursor-pointer py-3 font-bold text-[var(--teal)]">Carry a step forward</summary>
          <label htmlFor="earlier-step" className="block font-semibold">A step from an earlier review</label>
          <p id="step-help" className="mt-1 text-[var(--text-secondary)]">Type a step you remember or paste it from your own copy. Keep it, adapt it or let it go. It will be included in any copy you download.</p>
          <input type="text" id="earlier-step" aria-describedby="step-help notes-help" maxLength={2400}
            autoComplete="off" autoCorrect="off" spellCheck={false} value={previousStep}
            onChange={event => { setPreviousStep(event.target.value); edited(); }}
            className="ga-control my-3 min-h-11 w-full rounded-xl px-3 text-base" />
          <button type="button" className={button} disabled={!canSuggest || !previousStep.trim()}
            onClick={() => fillStep(previousStep)}>Use as my next step</button>
        </details>
        <p className="text-[var(--text-secondary)]">{canSuggest ? "Either option fills the empty box below. You can edit it." : "Your next step is below. Edit it directly or empty the box to use a suggestion."}</p>
      </div>}
      <textarea className="ga-control mt-3 block w-full resize-y rounded-xl p-3 text-base leading-7" id={"reflection-" + index}
        ref={index === last ? nextStep : undefined}
        rows={3} maxLength={2400} autoComplete="off" autoCorrect="off" spellCheck={false} aria-describedby="notes-help"
        value={notes[index]} onChange={event => {
          const value = event.target.value;
          setNotes(previous => previous.map((entry, i) => i === index ? value : entry));
          edited();
        }} />
      {review && index === last && <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
        <strong className="block text-[var(--teal)]">When you come back</strong>{review.followUp}
      </p>}
    </div>)}
    <p className="mt-5 text-sm leading-6 text-[var(--text-secondary)]">The text file includes all the questions and any notes you wrote. Anyone with access to the file can read it.</p>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button type="button" className="min-h-12 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)]" onClick={download}>
        {guide.review ? (filled ? "Download my review (TXT)" : "Download blank review (TXT)")
          : (filled ? "Download my reflection (TXT)" : "Download blank reflection (TXT)")}
      </button>
      {!confirm && <button className={button} disabled={!filled} onClick={() => setConfirm(true)}
        ref={node => {
          if (node && restoreClear.current) {
            restoreClear.current = false;
            node.focus();
          }
        }}>Clear notes</button>}
    </div>
    {confirm && <div role="group" aria-labelledby="clear-warning" className="mt-3 flex flex-wrap items-center gap-3"
      onKeyDown={event => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          cancelClear();
        }
      }}>
      <p id="clear-warning" className="w-full text-sm">Clear all the answers? You cannot undo this.</p>
      <button className={button} autoFocus onClick={cancelClear}>Keep writing</button>
      <button className={button} onClick={() => {
        clear();
        setCleared(true);
        heading.current?.focus();
      }}>Yes, clear notes</button>
    </div>}
    {error && <p role="alert" className="mt-2 text-[var(--coral)]">The download didn’t start. You can still select and copy your notes.</p>}
  </section>;
}
