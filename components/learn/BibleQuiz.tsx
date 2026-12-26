"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PracticeCompletion, goldButton, textLink } from "@/components/learn/PracticeControls";
import type { BibleQuiz as Quiz } from "@/lib/learn/practice";
import { advanceQuiz, challengeHref, quizId, quizScore, startAttempt } from "@/lib/learn/practice-progress";

type Props = {
  quiz: Quiz;
  readings: { passage: string; content: ReactNode }[];
  challengeTitle: string;
};

const label = "text-xs font-bold tracking-[0.12em] text-[var(--teal)] uppercase";

export function BibleQuiz({ quiz, readings, challengeTitle }: Props) {
  const [attempt, setAttempt] = useState(startAttempt);
  const { questions } = quiz;
  const { index, choice, answers } = attempt;
  const total = questions.length;
  const question = questions[index];
  const checked = answers.length > index;
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const moving = useRef(false);

  useEffect(() => {
    if (!moving.current) return;
    moving.current = false;
    const target = checked ? feedback.current : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: checked ? "nearest" : "start" });
  }, [checked, index]);

  function advance(type: "check" | "next" | "restart") {
    moving.current = true;
    setAttempt(current => advanceQuiz(current, { type }, total));
  }

  if (index >= total) {
    const score = quizScore(answers, questions);
    return (
      <div>
        <div className="ga-surface rounded-2xl p-5 @lg:p-7">
          <p className={label}>Quiz finished</p>
          <h2 ref={heading} tabIndex={-1} className="ga-display mt-3 scroll-mt-36 text-4xl text-[var(--cream)] focus:outline-none">
            {score} of {total} correct
          </h2>
          <p className="ga-reading-copy mt-3 leading-7 text-[var(--text-secondary)]">
            {score === total ? "You found every answer. Which passage would you like to carry into your day?" :
              "Take another look at the passages below. You can try these questions again whenever you like."}
          </p>
          <p className="mt-5 mb-2 text-sm leading-6 text-[var(--text-secondary)]">Only completion can be added to My library. Your answers and score stay on this page.</p>
          <PracticeCompletion id={quizId(quiz.slug)} label="quiz" />
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5">
            <Link className={goldButton} href={challengeHref(quiz.slug)}>Try the challenge<span className="sr-only"> · {challengeTitle}</span> →</Link>
            <button type="button" className={textLink} onClick={() => advance("restart")}>Try again</button>
            <Link className={textLink} href="/learn?section=quizzes">More quizzes</Link>
          </div>
        </div>
        <h2 className="ga-display mt-7 text-2xl text-[var(--cream)]">Review your answers</h2>
        <ol className="mt-3 divide-y divide-white/10">
          {questions.map((item, i) => {
            const correct = answers[i] === item.answer;
            return (
              <li key={item.devotion} className="py-4">
                <p className={`text-xs font-bold ${correct ? "text-[var(--teal)]" : "text-[var(--accent-hover)]"}`}>{correct ? "Correct" : "Revisit"} · {readings[i].passage}</p>
                <h3 className="mt-2 font-semibold">{i + 1}. {item.question}</h3>
                {!correct && <p className="mt-2 text-sm text-[var(--text-secondary)]">You chose “{item.choices[answers[i]]}”</p>}
                <p className="mt-2 font-semibold text-[var(--teal)]">{item.choices[item.answer]}</p>
                <p className="ga-reading-copy mt-1 leading-7 text-[var(--text-secondary)]">{item.explanation}</p>
                {readings[i].content}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const correct = choice === question.answer;
  return (
    <section className="ga-surface rounded-2xl px-4 py-5 @sm:px-6 @lg:p-7">
      <div className="flex items-center justify-between gap-4">
        <p id="question-number" className={label}>Question {index + 1} of {total}</p>
        <div className="flex w-1/3 gap-1" aria-hidden="true">
          {questions.map((item, i) => <span key={item.devotion} className={`h-1.5 flex-1 rounded-full ${i < answers.length ? "bg-[var(--teal)]" : i === index ? "bg-[var(--accent)]" : "bg-white/15"}`} />)}
        </div>
      </div>
      <h2 id="quiz-question" aria-describedby="question-number" ref={heading} tabIndex={-1} className="ga-display mt-4 scroll-mt-36 text-2xl leading-tight text-[var(--cream)] focus:outline-none @lg:text-3xl">{question.question}</h2>
      <div className="my-2" key={question.devotion}>{readings[index].content}</div>
      <fieldset aria-labelledby="quiz-question" disabled={checked} className="space-y-2.5" key={index}>
        {question.choices.map((answer, i) => {
          const selected = choice === i;
          const style = checked && question.answer === i ? "border-[var(--teal)] bg-[var(--teal-glow)]" :
            checked && selected ? "border-[var(--coral)] bg-[var(--coral-glow)]" :
            selected ? "border-[var(--accent)] bg-[var(--accent-glow)]" : "border-white/15";
          return (
            <label key={i} className={`flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--accent-hover)] ${checked ? "" : "cursor-pointer hover:border-[var(--accent)]/70"} ${style}`}>
              <input type="radio" name="answer" className="size-4 shrink-0 accent-[var(--accent-hover)]" value={i} checked={selected}
                onChange={() => setAttempt(current => advanceQuiz(current, { type: "choose", choice: i }, total))} />
              <span className="ga-reading-copy font-medium">{answer}</span>
              {checked && question.answer === i && <span aria-hidden="true" className="ml-auto font-bold text-[var(--teal)]">✓</span>}
            </label>
          );
        })}
      </fieldset>
      {checked ? (
        <div ref={feedback} tabIndex={-1} className="mt-5 scroll-mt-28 scroll-mb-28 focus:outline-none">
          <div role="status">
            <h3 className={`font-bold ${correct ? "text-[var(--teal)]" : "text-[var(--accent-hover)]"}`}>
              {correct ? "That’s right." : "The answer is"} “{question.choices[question.answer]}”
            </h3>
            <p className="ga-reading-copy mt-2 leading-7 text-[var(--text-secondary)]">{question.explanation}</p>
            <p className="mt-2 text-sm font-medium text-[var(--cream)]">{readings[index].passage} · World English Bible</p>
          </div>
          <button type="button" className={`${goldButton} mt-5`} onClick={() => advance("next")}>
            {index === total - 1 ? "See results" : "Next question"} <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <button type="button" className={`${goldButton} mt-5`} disabled={choice === null} onClick={() => advance("check")}>
          Check answer
        </button>
      )}
    </section>
  );
}
