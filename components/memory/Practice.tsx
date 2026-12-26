"use client";

import { useGuideLanguage } from "@/components/study/StudyLanguage";
import { memoryLabels } from "@/lib/memory/labels";

import { Fragment, useRef, useState, type ReactNode } from "react";
import type { Verse } from "@/lib/study/readings";
import { checkWording, gaps } from "@/lib/memory/practice";

const control = "min-h-11 rounded-xl border border-[#2f4d38]/40 px-3 py-2 text-sm font-bold text-[#264731] enabled:hover:bg-[#29492f]/10 disabled:opacity-55";

export function Practice({ verse, children }: { verse: Verse; children: ReactNode }) {
  const [language] = useGuideLanguage();
  const t = memoryLabels(language);
  const [level, setLevel] = useState(0);
  const [hints, setHints] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<ReturnType<typeof checkWording> | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const words = verse.text.split(/\s+/);
  const hidden = gaps(words.length, level, hints);
  const count = hidden.filter(Boolean).length;
  const covered = count === words.length;
  const hint = hints ? words[gaps(words.length, level, hints - 1).indexOf(true)] : null;

  function cover(stage: number) {
    setLevel(stage);
    setHints(0);
    setFeedback(null);
  }

  return (
    <div className="min-w-0">
      <section id="verse" tabIndex={-1} aria-labelledby="memory-reading" className="ga-light-panel scroll-mt-24 rounded-2xl p-5 [color-scheme:light] @xl:p-7 [&_:focus-visible]:outline-[#245133]!">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 lang="en" dir="ltr" id="memory-reading" className="ga-display text-3xl">{verse.reference}</h2>
          <span lang="en" dir="ltr" className="text-sm font-semibold text-[#46593f]">World English Bible</span>
        </div>
        <div key={level}>{children}</div>
        <blockquote lang="en" dir="ltr" className="ga-reading-copy my-6 font-serif text-2xl leading-[1.65] @4xl:text-[1.7rem]" aria-hidden={covered || undefined}>
          {!count ? verse.text : words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              {hidden[i] ? <>
                <span aria-hidden="true" className="inline-block h-[.86em] rounded-sm border-b-2 border-[#627e69] bg-[#2c5b39]/10 align-baseline"
                  style={{ width: Math.min(12, Math.max(2, word.length * .85)) + "ch" }} />
                <span className="sr-only">blank</span>
              </> : word}
            </Fragment>
          ))}
        </blockquote>
        <p role="status" aria-atomic="true" className="mb-3 text-sm leading-6 text-[#3d583c]">
          {hint && <><strong dir="ltr" lang="en">{hint}</strong> · </>}
          {covered ? t.allHidden : count ? t.hidden + " · " + count : t.visible}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={control} disabled={covered} onClick={() => cover(count ? Math.min(3, level + 1) : 1)}>{t.hide}</button>
          <button type="button" className={control} disabled={covered} onClick={() => cover(3)}>{t.hideAll}</button>
          <button type="button" className={control} disabled={!count} onClick={() => setHints(hints + 1)}>{t.hint}</button>
          <button type="button" className={control} disabled={!count} onClick={() => cover(0)}>{t.reveal}</button>
        </div>
      </section>
      <section aria-labelledby="memory-writing" className="mt-5">
        <h2 id="memory-writing" className="ga-display text-2xl text-[var(--cream)]"><label htmlFor="memory-answer">{t.write}</label></h2>
        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]" id="memory-help">
          {t.help}
        </p>
        <textarea lang="en" dir="ltr" id="memory-answer" ref={input} aria-describedby="memory-help" value={answer}
          onChange={event => { setAnswer(event.target.value); setFeedback(null); }}
          spellCheck={false} autoCorrect="off" autoComplete="off" autoCapitalize="none" maxLength={1200} rows={3}
          className="ga-control mt-3 block w-full resize-y scroll-mb-28 p-4 text-base leading-7" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled={!answer.trim()} onClick={() => setFeedback(checkWording(verse.text, answer))}
            className="min-h-11 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#251d0c] hover:bg-[var(--cream)] disabled:opacity-60">{t.check}</button>
          <button type="button" disabled={!answer} onClick={() => { setAnswer(""); setFeedback(null); input.current?.focus(); }}
            className="min-h-11 px-2 text-sm font-semibold text-[var(--text-secondary)] hover:underline disabled:opacity-60">{t.clear}</button>
        </div>
        <p role="status" aria-atomic="true" className="mt-3 rounded-xl bg-[var(--teal-glow)] p-3 leading-7 text-[var(--cream)] empty:hidden">
          {feedback?.match && <span aria-hidden="true">✓ </span>}{feedback && <span lang="en" dir="ltr">{feedback.message}</span>}
        </p>
      </section>
    </div>
  );
}
