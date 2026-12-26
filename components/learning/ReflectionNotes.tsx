"use client";

import { useRef, useState } from "react";
import { DraftGuard } from "./DraftGuard";
import { monthlyPause, reflectionText, promptLabels, stepChoices, type ReflectionGuide, type ReviewExtras } from "@/lib/learning/reflections";

const button = "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 px-4 py-2 text-sm font-bold text-[var(--cream)] hover:bg-white/10 disabled:opacity-50";

export function ReflectionNotes({ guide: suggested, choices }: { guide: ReflectionGuide; choices?: readonly ReflectionGuide[] }) {
  const [picked, setPicked] = useState("");
  const guide = choices?.find(item => item.slug === picked) ?? suggested;
  const blank = () => guide.prompts.map(() => "");
  const [notes, setNotes] = useState<string[]>(blank);
  const [previousStep, setPreviousStep] = useState("");
  const [extra, setExtra] = useState<ReviewExtras>({});
  const [monthlyOpen, setMonthlyOpen] = useState(false);
  const choice = stepChoices.find(item => item.id === extra.choice);
  const stages = promptLabels(guide);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  const [cleared, setCleared] = useState(false);
  const restoreClear = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextStep = useRef<HTMLTextAreaElement>(null);
  const { review } = guide;
  const last = guide.prompts.length - 1;
  const filled = !!previousStep || notes.some(Boolean) || Object.values(extra).some(Boolean);
  const canSuggest = !notes[last];

  function edited() {
    // A library refresh can change the suggested day. Keep a draft with the
    // passage its writer saw, including edits made before marks finish loading.
    if (choices && !picked) setPicked(guide.slug);
    setCleared(false);
    setConfirm(false);
  }

  function updateExtra(field: keyof ReviewExtras, value: string) {
    setExtra(previous => ({ ...previous, [field]: value }));
    edited();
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
    setExtra({});
    setMonthlyOpen(false);
    setError(false);
    setConfirm(false);
  }

  function download() {
    setError(false);
    try {
      const file = new Blob(["\uFEFF", reflectionText(guide, notes, previousStep, extra)], { type: "text/plain;charset=utf-8" });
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
    {guide.planReading && choices && <div className="mt-4 min-w-0">
      <label htmlFor="plan-reading" className="text-sm font-bold text-[var(--teal)]">Choose a reading to reflect on</label>
      <select id="plan-reading" value={guide.slug} disabled={filled} autoComplete="off" aria-describedby="plan-choice-help"
        className="ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full rounded-xl px-2 text-base"
        onChange={event => {
          const value = event.target.value;
          if (!filled && choices.some(item => item.slug === value)) setPicked(value);
        }}>
        {choices.map(item => <option key={item.slug} value={item.slug}>
          Day {item.planReading?.day} · {item.passage}{item.planReading?.marked && " · Complete"}
        </option>)}
      </select>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]" id="plan-choice-help">
        {filled ? "Your draft stays with this reading. Download a copy if you like, then clear your notes to choose another day."
          : "Choose any day before you start writing. You can read the full passage from Your readings."}
      </p>
      <div className="mt-4 rounded-2xl border-s-2 border-[var(--teal)] bg-[var(--teal-glow)] p-4">
        <h3 aria-live="polite" aria-atomic="true" className="font-bold text-[var(--cream)]">Day {guide.planReading.day} · {guide.title}</h3>
        {guide.planReading.note && <p className="mt-2 text-sm leading-6"><strong>Reading note</strong> · {guide.planReading.note}</p>}
        <blockquote className="ga-reading-copy mt-3 font-serif text-xl leading-8 text-[var(--cream)]">
          {guide.planReading.text}
          <footer className="mt-2 font-sans text-sm font-bold text-[var(--teal)]">{guide.planReading.reference} · World English Bible</footer>
        </blockquote>
      </div>
    </div>}
    {guide.alternative && <aside className="mt-4 rounded-xl border border-white/15 p-4 text-sm leading-6">
      <strong className="mb-1 block text-[var(--teal)]">Another way to reflect</strong>
      {guide.alternativeVerse && <blockquote className="ga-reading-copy mb-3 font-serif text-lg leading-7 text-[var(--cream)]">
        {guide.alternativeVerse.text}
        <footer className="mt-1 font-sans text-sm text-[var(--text-secondary)]">{guide.alternativeVerse.verse} · World English Bible</footer>
      </blockquote>}
      <p>{guide.alternative}</p>
    </aside>}
    {guide.prompts.map((prompt, index) => <div key={prompt} className="mt-6">
      <label className="block leading-7" htmlFor={"reflection-" + index}>
        <span className="mb-1 block text-sm font-bold text-[var(--teal)]">{index + 1} · {stages[index]}</span>
        {prompt}
      </label>
      {guide.planReading && index === 1 && <details className="mt-2 rounded-xl border border-white/15 px-4">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-[var(--teal)]">An optional prayer</summary>
        <p className="pb-4 font-serif text-xl leading-8 text-[var(--cream)]">{guide.prayer}</p>
      </details>}
      {guide.planReading && review && index === 2 && <div className="mt-3 rounded-xl bg-white/[0.04] p-4 text-sm leading-6">
        <p className="font-bold text-[var(--accent-hover)]">Optional faith challenge</p>
        <p className="mt-1">{review.activity}</p>
      </div>}
      {review && index === last && <div className="mt-3 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6">
        {!guide.planReading && <>
          <p className="font-bold text-[var(--accent-hover)]">An optional activity · {guide.passage}</p>
          <p>{review.activity}</p>
        </>}
        <button type="button" className={button} disabled={!canSuggest} onClick={() => fillStep(review.activity)}>
          {guide.planReading ? "Use the faith challenge" : "Use this idea"}
        </button>
        <details className="border-t border-white/10">
          <summary className="min-h-11 cursor-pointer py-3 font-bold text-[var(--teal)]">Carry a step forward</summary>
          <label htmlFor="earlier-step" className="block font-semibold">A step from an earlier review</label>
          <p id="step-help" className="mt-1 text-[var(--text-secondary)]">Type a step you remember or paste it from your own copy. Only a text file you download will include these answers.</p>
          <input type="text" id="earlier-step" aria-describedby="step-help notes-help" maxLength={2400}
            autoComplete="off" autoCorrect="off" spellCheck={false} value={previousStep}
            onChange={event => { setPreviousStep(event.target.value); edited(); }}
            className="ga-control my-3 min-h-11 w-full rounded-xl px-3 text-base" />
          <label className="block font-semibold" htmlFor="step-choice">How did it go?</label>
          <select id="step-choice" autoComplete="off" className="ga-control mt-2 min-h-11 w-full rounded-xl px-3 text-base"
            value={extra.choice ?? ""} onChange={event => updateExtra("choice", event.target.value)}>
            <option value="">Choose if you like</option>
            {stepChoices.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <p className="mt-2 text-[var(--teal)]" id="step-prompt" role="status">{choice?.prompt}</p>
          <label className="mt-2 block font-semibold" htmlFor="step-outcome">What I noticed</label>
          <input type="text" id="step-outcome" aria-describedby="step-prompt notes-help" maxLength={2400}
            autoComplete="off" autoCorrect="off" spellCheck={false} value={extra.outcome ?? ""}
            onChange={event => updateExtra("outcome", event.target.value)}
            className="ga-control my-3 min-h-11 w-full rounded-xl px-3 text-base" />
          {choice?.id !== "release" && <button type="button" className={button} disabled={!canSuggest || !previousStep.trim()}
            onClick={() => fillStep(previousStep)}>Use as my next step</button>}
        </details>
        <p className="text-[var(--text-secondary)]">{canSuggest ? "You can write your own step below, edit a suggestion or leave it blank." : "Your next step is below. Edit it directly or empty the box to use a suggestion."}</p>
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
      {review?.period === "month" && index === 1 && <div className="mt-3 rounded-2xl border border-white/15 px-4">
        <button type="button" aria-expanded={monthlyOpen} aria-controls="monthly-pause" onClick={() => setMonthlyOpen(!monthlyOpen)}
          className="flex min-h-12 w-full items-center justify-between gap-3 text-start text-sm font-bold text-[var(--teal)]">
          Prayer and gratitude · Optional <span aria-hidden="true">{monthlyOpen ? "−" : "+"}</span>
        </button>
        {!monthlyOpen && (extra.prayer || extra.gratitude) && <p className="pb-3 text-sm text-[var(--text-secondary)]">Your answers are included in the text download.</p>}
        <div id="monthly-pause" hidden={!monthlyOpen}>
          {monthlyOpen && monthlyPause.map(item => <div key={item.field} className="mb-4">
            <label htmlFor={"monthly-" + item.field} className="block text-sm leading-6">
              <span className="mb-1 block font-bold text-[var(--cream)]">{item.label}</span>{item.question}
            </label>
            <textarea id={"monthly-" + item.field} aria-describedby="notes-help" rows={3} maxLength={2400}
              autoComplete="off" autoCorrect="off" spellCheck={false} value={extra[item.field] ?? ""}
              onChange={event => updateExtra(item.field, event.target.value)}
              className="ga-control mt-2 block w-full resize-y rounded-xl p-3 text-base leading-7" />
          </div>)}
        </div>
      </div>}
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
