"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { StudyLanguagePicker, useGuideLanguage } from "@/components/study/StudyLanguage";
import { WeekLandscape } from "@/components/learn/WeekLandscape";
import { languages } from "@/lib/gospel/languages";
import { passageKey } from "@/lib/study/pairs";
import { withLanguage } from "@/lib/study/navigation";
import { quizLabels } from "@/lib/learning/quiz-labels";
import { acceptsWord, nextRevision, revisit, revisionPool, startRound, type Attempt } from "@/lib/learning/chapter-practice";
import type { Chapter } from "@/lib/learning/chapter-library";
import type { PlanLength } from "@/lib/learning/plan";
import type { ReadingFocus } from "@/lib/learn/guidance";

const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline-offset-4 hover:underline";
const gold = "min-h-12 rounded-xl bg-[var(--accent-hover)] px-5 py-3 text-sm font-bold text-[#201e0e] hover:bg-[var(--cream)] disabled:opacity-50";
const panel = "min-w-0 rounded-2xl border border-white/15 bg-white/[0.03] p-4 @lg:p-6";
const field = "ga-control mt-2 block min-h-12 w-full min-w-0 rounded-xl px-3 text-base";
type Props = {
  chapters: Chapter[];
  linked: { focus: ReadingFocus; days: PlanLength; day: number } | null;
  initial?: string;
  path: string;
};

export function ChapterQuiz({ chapters, linked, initial, path }: Props) {
  const { state, ready } = useReading();
  const [language] = useGuideLanguage();
  const t = quizLabels(language);
  const [chosen, choose] = useState(initial ?? chapters[0].id);
  const [offset, setOffset] = useState(0);
  const [attempt, setAttempt] = useState<Attempt | null>(() => initial ? startRound([initial]) : null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const pool = ready ? revisionPool(chapters, state) : [];
  const task = attempt?.tasks[index];
  const item = task && chapters.find(c => c.id === task.id);
  const check = item?.check[language];
  const kind = task?.kind;
  const checked = !!attempt && attempt.answers.length > index;
  const evidence = item && (kind === "understand" ? item.evidence : kind === "locate" ? item.trace : item.focus);
  const line = item?.lines.find(row => row.number === evidence);
  const correct = item && (kind === "understand" ? String(item.correct) : kind === "locate" ? item.trace : item.recall.word);
  const missed = attempt && revisit(attempt);

  function move(toFeedback = false) {
    requestAnimationFrame(() => {
      const target = toFeedback ? feedback.current : heading.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }

  function begin(next: Attempt | null) {
    setChoice("");
    setIndex(0);
    setAttempt(next);
    move();
  }

  function revise() {
    begin(startRound(nextRevision(pool, offset), true));
    setOffset(value => value + 3);
  }

  function answer(reveal = false) {
    if (!attempt || checked || !correct || (!reveal && !choice.trim())) return;
    const matched = !reveal && (kind === "recall" ? acceptsWord(correct, choice) : choice === correct);
    setAttempt({ ...attempt, answers: [...attempt.answers, matched] });
    move(true);
  }

  function explore(chapter: Chapter, number: string) {
    return withLanguage(`/explore?passage=${passageKey(chapter.passage)}&verse=${passageKey(chapter.chapter + ":" + number)}` as const, language);
  }

  const back = linked && <Link className={link} prefetch={false}
    href={{ pathname: "/learn/plan", query: { plan: linked.focus, days: linked.days, day: linked.day }, hash: "plan-day" }}>
    {t.plan} {linked.day} →
  </Link>;
  return <article className="@container mx-auto max-w-[57rem] text-[var(--cream)] [overflow-wrap:anywhere]" lang={language} dir={languages[language].dir}>
    <nav className="flex flex-wrap items-center justify-between gap-x-4">
      {back ?? <Link className={link} href="/today">{t.personal}</Link>}
      <Link className={link} href="/learn?section=quizzes">{t.all}</Link>
    </nav>
    <header className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#163935] to-[#38604d] p-4 @lg:p-6">
      <div className="@2xl:w-2/3">
        <h1 className="ga-display text-3xl leading-tight text-[#fffaf0] @lg:text-5xl">{t.heading}</h1>
        {!attempt && <p className="mt-2 text-sm leading-6 text-[#e2f1e7] @lg:text-base">{t.intro}</p>}
      </div>
      <div className="absolute bottom-0 end-0 hidden h-full w-[32%] @2xl:block"><WeekLandscape /></div>
    </header>
    <div className="my-4"><StudyLanguagePicker path={path} questions /></div>
    {!attempt ? <div className="grid items-start gap-4 @2xl:grid-cols-2">
      <section className={panel}>
        <h2 ref={heading} tabIndex={-1} className="ga-display scroll-mt-36 text-2xl">{t.chapter}</h2>
        <select className={field} aria-label={t.chapter} value={chosen} dir="ltr" onChange={event => choose(event.target.value)}>
          {chapters.map(entry => <option lang="en" key={entry.id} value={entry.id}>{entry.passage}</option>)}
        </select>
        <button type="button" className={gold + " mt-4"} onClick={() => begin(startRound([chosen]))}>{t.start}</button>
      </section>
      <section className={panel}>
        <h2 className="ga-display text-2xl">{t.revise}</h2>
        <p className="my-3 leading-7 text-[var(--text-secondary)]">{ready && !pool.length ? t.empty : t.source}</p>
        {!ready && <ReadingStatus announce />}
        {!!pool.length && <>
          <p className="mb-3 text-sm font-bold text-[var(--teal)]" dir="ltr" lang="en">
            {nextRevision(pool, offset).map(id => chapters.find(c => c.id === id)?.passage).join(" · ")}
          </p>
          <button type="button" className={gold} onClick={revise}>{t.revise}</button>
        </>}
      </section>
    </div> : task && item && check && line ?
      <section key={index} className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
          <span className="text-[var(--teal)]">{t.questionNo} {index + 1} / {attempt.tasks.length}</span>
          <bdi dir="ltr" lang="en">{item.passage}</bdi>
        </div>
        <div aria-hidden="true" className="my-3 flex gap-1">
          {attempt.tasks.map((_, n) => <span key={n} className={"h-1.5 flex-1 rounded-full " +
            (n < attempt.answers.length ? "bg-[var(--teal)]" : n === index ? "bg-[var(--accent-hover)]" : "bg-white/15")} />)}
        </div>
        <h2 ref={heading} id="quiz-prompt" tabIndex={-1} className="ga-display scroll-mt-36 text-2xl leading-tight @md:text-3xl">
          {kind === "understand" ? check.question : kind === "locate" ? t.locate : t.recall}
        </h2>
        {kind !== "understand" && <blockquote lang="en" dir="ltr" className="ga-reading-copy mt-4 border-s-2 border-[var(--teal)] ps-4 font-serif text-xl leading-8">
          {kind === "recall" ? item.recall.gap : line.text}
        </blockquote>}
        <details className="my-3">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-[var(--teal)]"><bdi lang="en" dir="ltr">World English Bible · {item.passage}</bdi></summary>
          <div lang="en" dir="ltr" className="space-y-2 py-2 font-serif text-lg leading-8">
            {item.lines.map(verse => <p key={verse.number} className="ga-reading-copy"><sup className="me-2 font-sans text-xs text-[var(--teal)]">{verse.number}</sup>{verse.text}</p>)}
          </div>
        </details>
        <form onSubmit={event => {event.preventDefault(); answer();}}>
          {kind === "recall" ? <>
            <input lang="en" dir="ltr" autoComplete="off" autoCorrect="off" spellCheck={false} aria-labelledby="quiz-prompt"
              maxLength={70} value={choice} disabled={checked} className={field} onChange={event => setChoice(event.target.value)} />
            {!checked && <details><summary className="min-h-11 cursor-pointer py-3 text-sm text-[var(--teal)]">{t.hint}</summary>
              <bdi dir="ltr">{item.recall.word[0]}…</bdi></details>}
          </> : <fieldset aria-labelledby="quiz-prompt" className="grid min-w-0 gap-2" disabled={checked}>
            {(kind === "understand" ? check.choices : item.numbers).map((text, n) => {
              const value = kind === "understand" ? String(n) : text;
              return <label key={n} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-white/15 px-3 py-2 has-checked:border-[var(--teal)] has-checked:bg-[var(--teal-glow)]">
                <input type="radio" name="answer" className="size-4 shrink-0 accent-[var(--teal)]" value={value}
                  checked={choice === value} onChange={() => setChoice(value)} />
                {kind === "understand" ? text : <bdi dir="ltr" lang="en">{item.chapter}:{text}</bdi>}
              </label>;
            })}
          </fieldset>}
          {!checked && <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
            <button type="submit" className={gold} disabled={!choice.trim()}>{t.check}</button>
            <button type="button" className={link} onClick={() => answer(true)}>{t.skip}</button>
          </div>}
        </form>
        {checked && <div ref={feedback} tabIndex={-1} className="mt-4 scroll-mt-36 rounded-xl bg-[var(--teal-glow)] p-4 leading-7">
          <p role="status" className="font-bold text-[var(--teal)]">
            {attempt.answers[index] ? t.correct : t.again} {kind === "understand" ? check.choices[item.correct]
              : <bdi dir="ltr" lang="en">{kind === "recall" ? item.recall.word : item.chapter + ":" + line.number}</bdi>}
          </p>
          {kind === "understand" && <p className="mt-2">{check.explanation}</p>}
          <blockquote className="ga-reading-copy mt-3 font-serif text-lg" lang="en" dir="ltr">{line.text}
            <footer className="mt-1 font-sans text-sm">{item.chapter}:{line.number} · World English Bible</footer>
          </blockquote>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <button className={gold} type="button" onClick={() => {setIndex(index + 1); setChoice(""); move();}}>
              {index + 1 < attempt.tasks.length ? t.next : t.finish}
            </button>
            <Link prefetch={false} className={link} href={explore(item, line.number)} target="_blank" rel="noopener noreferrer">{t.explore} ↗</Link>
          </div>
        </div>}
      </section> :
      <section className={panel}>
        <h2 className="ga-display scroll-mt-36 text-3xl" tabIndex={-1} ref={heading}>{t.complete}</h2>
        <ul className="mt-4 divide-y divide-white/15">
          {attempt.tasks.map((exercise, n) => {
            const entry = chapters.find(c => c.id === exercise.id)!;
            const number = exercise.kind === "locate" ? entry.trace : exercise.kind === "recall" ? entry.focus : entry.evidence;
            return <li key={n} className="flex flex-wrap items-center justify-between gap-x-4">
              <span>{n + 1}. {attempt.answers[n] ? t.correct : t.again}</span>
              <Link className={link} prefetch={false} target="_blank" rel="noopener noreferrer" href={explore(entry, number)}>
                <bdi lang="en" dir="ltr">{entry.chapter}:{number}</bdi> ↗
              </Link>
            </li>;
          })}
        </ul>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          {!!missed?.tasks.length && <button className={gold} onClick={() => begin(missed)}>{t.revisit}</button>}
          <button className={link} onClick={() => begin({ tasks: attempt.tasks, answers: [] })}>{t.retry}</button>
          {pool.length > 3 && <button className={link} onClick={revise}>{t.another}</button>}
          <button className={link} onClick={() => begin(null)}>{t.choose}</button>
          {back}
        </div>
      </section>}
    <p className="my-4 text-sm leading-6 text-[var(--text-secondary)]">{t.private}</p>
  </article>;
}
