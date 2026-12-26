"use client";

import { useRef, useState } from "react";
import { DraftGuard } from "./DraftGuard";
import { reflectionText, promptLabels, type ReflectionGuide } from "@/lib/learning/reflections";

const button = "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 px-4 py-2 text-sm font-bold text-[var(--cream)] hover:bg-white/10 disabled:opacity-50";

export function ReflectionNotes({ guide }: { guide: ReflectionGuide }) {
  const blank = () => guide.prompts.map(() => "");
  const [notes, setNotes] = useState<string[]>(blank);
  const stages = promptLabels(guide);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  const [cleared, setCleared] = useState(false);
  const restoreClear = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const filled = notes.some(value => value.length > 0);

  function cancelClear() {
    restoreClear.current = true;
    setConfirm(false);
  }

  function clear() {
    setNotes(blank());
    setError(false);
    setConfirm(false);
  }

  function download() {
    setError(false);
    try {
      const file = new Blob(["\uFEFF", reflectionText(guide, notes)], { type: "text/plain;charset=utf-8" });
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
      <textarea className="ga-control mt-3 block w-full resize-y rounded-xl p-3 text-base leading-7" id={"reflection-" + index}
        rows={3} maxLength={2400} autoComplete="off" autoCorrect="off" spellCheck={false} aria-describedby="notes-help"
        value={notes[index]} onChange={event => {
          const value = event.target.value;
          setNotes(previous => previous.map((entry, i) => i === index ? value : entry));
          setCleared(false);
          setConfirm(false);
        }} />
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
