"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";
import { CopyText } from "@/components/courses/CopyText";
import type { PassageStudy } from "@/lib/explore/checks";
import type { Discovery } from "@/lib/explore/discoveries";
import { explorePath, memorisePath } from "@/lib/explore/links";
import { parts, traceWords, wordKey } from "@/lib/explore/words";
import type { Reading } from "@/lib/study/readings";
import { UnderstandingCheck } from "./UnderstandingCheck";
import { GuideLanguages } from "./GuideLanguages";
import { ExploreFurther, type FurtherStudy } from "./ExploreFurther";
import { StudyLanguagePicker, useGuideLanguage } from "@/components/study/StudyLanguage";
import { studyLabels } from "@/lib/study/labels";
import { withLanguage } from "@/lib/study/navigation";
import { translatedCare } from "@/lib/explore/care";
import type { StudyLanguage } from "@/lib/explore/languages";
import type { TranslatedCheck } from "@/lib/explore/translated-checks";
import { checkLabels } from "@/lib/explore/check-labels";

const lenses = [
  { title: "People", question: "Who speaks, acts or receives something here?",
    action: "Look for names and pronouns. Separate what the verse tells you from what you would need more context to know." },
  { title: "Actions", question: "Which words describe something happening or being asked?",
    action: "Read the line slowly. Name the action, who is involved and what changes, if anything." },
  { title: "Language", question: "What word or image would you miss most if it disappeared from this line?",
    action: "Put the thought in your own words, then read the original again. What did your version leave out?" },
];

const muted = "text-[var(--text-secondary)]";
const quiet = "min-h-11 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm font-semibold hover:bg-white/5";
const pill = "min-h-11 min-w-11 rounded-xl border px-3 py-1.5 text-sm font-semibold ";
const active = "border-[var(--teal)] bg-[var(--teal-glow)] text-[var(--teal)]";
const inactive = "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--teal)]";

function range(section: Discovery) {
  return section.first === section.last ? "Verse " + section.first : "Verses " + section.first + "–" + section.last;
}

function Line({ text, trace }: { text: string; trace: string }) {
  if (!trace) return text;
  return parts(text).map((part, i) => i % 2 && wordKey(part) === trace
    ? <mark className="rounded-sm bg-[var(--accent-hover)] text-black" key={i}>{part}</mark> : part);
}

type Props = {
  reading: Reading;
  sections?: Discovery[];
  theme?: string;
  initialIndex: number;
  study?: PassageStudy;
  note?: string;
  guides?: (StudyLanguage & { check: TranslatedCheck })[];
  matchesByVerse?: string[][];
  lessons?: { lang: string; dir: string; name: string; href: string }[];
  url: string;
  further: FurtherStudy;
};

export function VerseExplorer({ reading, sections, theme, initialIndex, study, note, lessons, guides, matchesByVerse, url, further }: Props) {
  const [language] = useGuideLanguage();
  const t = studyLabels(language);
  const guide = guides?.find(item => item.locale === language);
  const suffix = language === "en" ? "" : `&lang=${language}` as const;
  const { verses } = reading;
  const [index, setIndex] = useState(initialIndex);
  const [trace, setTrace] = useState("");
  const [lens, setLens] = useState(0);
  const [plain, setPlain] = useState(false);
  const { rows, words } = useMemo(() => traceWords(verses), [verses]);
  const verse = verses[index];
  const versePath = explorePath(reading.reference, verse.reference);
  const matches = words.get(trace);
  const contains = (part: Discovery, number: string) => Number(number) >= part.first && Number(number) <= part.last;
  const step = sections?.findIndex(part => contains(part, verse.number)) ?? -1;
  const section = sections?.[step];
  const choices = rows[index];
  const mainWords = choices.slice(0, 5);
  if (matches && !mainWords.includes(matches)) mainWords.push(matches);

  useEffect(() => {
    // On a streamed page the browser can resolve the fragment before the
    // question exists. Restore its target once the reader is mounted.
    if (window.location.hash === "#understanding") {
      const target = document.getElementById("understanding");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
      return;
    }
    if (initialIndex === 0 || window.location.hash) return;
    document.getElementById("passage-line-" + initialIndex)?.scrollIntoView({ block: "start" });
  }, [initialIndex]);

  function choose(next: number) {
    if (next < 0 || next >= verses.length) return;
    if (!matches?.lines.includes(next)) setTrace("");
    setIndex(next);
    // Keep only the public reference and language. Word traces and answers
    // stay local to the open reader.
    window.history.replaceState(null, "", explorePath(reading.reference, verses[next].reference) + suffix);
    // On narrow screens the panel moves with the verse. Keep the chosen line
    // in view when a panel earlier in the passage is removed.
    requestAnimationFrame(() => {
      const line = document.getElementById("passage-line-" + next);
      line?.focus({ preventScroll: true });
      line?.scrollIntoView({ block: "nearest" });
    });
  }

  const panel = <aside aria-label={"Look closely at " + verse.reference}
    style={{ gridRow: "1 / span " + (verses.length + 1) }}
    className="ga-surface my-3 min-w-0 rounded-2xl p-4 @lg:p-5 @3xl:sticky @3xl:top-24 @3xl:col-start-2 @3xl:my-0 @3xl:max-h-[calc(100dvh-7rem)] @3xl:self-start @3xl:overflow-auto">
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[var(--teal)]">
      <h3>Look closely</h3>
      <span>{section ? range(section) : verse.reference}</span>
    </div>
    {matchesByVerse?.[index]?.map(passage => <Link key={passage} prefetch={false}
      href={`${explorePath(passage, verse.reference)}${suffix}`}
      className="mt-2 flex min-h-11 items-center font-bold text-[var(--teal)] underline underline-offset-4">Study {verse.reference} in {passage} →</Link>)}
    {section ? <div key={section.first}>
      <h4 className="ga-display mt-2 text-2xl leading-tight text-[var(--cream)]">{section.title}</h4>
      <p className="mt-2 leading-7">{section.question}</p>
      <details className="mt-2">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[var(--accent-hover)]">Reveal a discovery</summary>
        <p className={"leading-7 " + muted}>{section.insight}</p>
        <p className="mt-3 border-l-2 border-[var(--teal)] pl-3 leading-6">{section.action}</p>
      </details>
    </div> : <div>
      <div role="group" aria-label="What to notice" className="mt-3 flex flex-wrap gap-2">
        {lenses.map(({ title }, i) => <button key={title} aria-pressed={i === lens} onClick={() => setLens(i)}
          className={pill + (i === lens ? active : inactive)}>{title}</button>)}
      </div>
      <div aria-live="polite">
        <p className="mt-3 font-semibold leading-7">{lenses[lens].question}</p>
        <p className={"mt-2 text-sm leading-6 " + muted}>{lenses[lens].action}</p>
      </div>
    </div>}
    <div className="mt-3 border-t border-[var(--border-subtle)] pt-4">
      <h4 className="font-bold text-[var(--cream)]">Trace a word</h4>
      <p className={"mt-1 text-sm leading-6 " + muted}>Choose a word from verse {verse.number} to mark each occurrence in this passage.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {mainWords.map(word => <button key={word.key} aria-pressed={word.key === trace}
          className={pill + (word.key === trace ? active : inactive)}
          onClick={() => setTrace(trace === word.key ? "" : word.key)}>
          {word.label} <span className="text-xs tabular-nums">×{word.count}</span>
        </button>)}
        {choices.length > 5 && <select aria-label={"All words in " + verse.reference}
          className="ga-control min-h-11 min-w-0 max-w-full px-2 text-base" value={trace} onChange={event => setTrace(event.target.value)}>
          <option value="">All words</option>
          {choices.map(word => <option key={word.key} value={word.key}>{word.label} ×{word.count}</option>)}
        </select>}
      </div>
      <p role="status" className="sr-only">{matches && matches.label + " occurs " + matches.count + (matches.count === 1 ? " time." : " times.")}</p>
      {matches && <div className="mt-2">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <p className="text-sm text-[var(--accent-hover)]">{matches.count} {matches.count === 1 ? "use" : "uses"} in {matches.lines.length} {matches.lines.length === 1 ? "verse" : "verses"}</p>
          <button className="min-h-11 text-sm font-bold underline underline-offset-4" onClick={() => setTrace("")}>Clear word</button>
        </div>
        {matches.lines.length > 1 && <div role="group" aria-label="Verses using this word" className="flex flex-wrap gap-1">
          {matches.lines.map(i => <button key={i} className={pill + (i === index ? active : inactive)}
            aria-label={"Go to " + verses[i].reference} aria-current={i === index ? "true" : undefined} onClick={() => choose(i)}>
            {verses[i].number}
          </button>)}
        </div>}
      </div>}
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      <Link prefetch={false} lang={language} dir={t.dir} href={withLanguage(memorisePath(reading.reference, verse.reference), language)}
        className="inline-flex min-h-11 items-center gap-2 font-bold text-[var(--teal)] underline underline-offset-4">
        {t.memorise} <bdi lang="en" dir="ltr">{verse.reference}</bdi> <span aria-hidden="true">{t.arrow}</span>
      </Link>
      <div dir={t.dir} lang={language}><CopyText label={t.copyVerse} text={new URL(withLanguage(versePath, language), url).href} /></div>
      <Link prefetch={false} href="/today" className="inline-flex min-h-11 items-center font-bold text-[var(--teal)] underline underline-offset-4 @3xl:hidden">My Day with God</Link>
    </div>
  </aside>;

  return <section aria-labelledby="selected-passage" className="mt-7">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-sm font-bold text-[var(--teal)]">{theme ?? "Open reading"} · {verses.length} {verses.length === 1 ? "verse" : "verses"}</p>
        <h2 id="selected-passage" tabIndex={-1} className="ga-display mt-1 scroll-mt-24 text-3xl text-[var(--cream)] @xl:text-4xl">{reading.reference}</h2>
      </div>
      <button className={quiet} onClick={() => setPlain(!plain)}>{plain ? "Show study prompts" : "Read without prompts"}</button>
    </header>
    {note && <aside aria-label={t.note} dir={t.dir} lang={language} className="mt-4 max-w-3xl border-s-2 border-[var(--accent)] ps-4 text-sm leading-6 text-[var(--text-secondary)]">
      <strong className="text-[var(--cream)]">{language === "en" ? "Reading note" : t.note}</strong> · {translatedCare(reading.reference, language) ?? note}
    </aside>}
    {!guides && !plain && <div className="mt-4"><StudyLanguagePicker path={versePath} /></div>}
    {study && guides && !plain && <GuideLanguages guides={guides} reading={reading} answer={study.answer} verseUrl={new URL(versePath, url).href} />}
    {study && !plain && <div className="mt-5 max-w-3xl">
      <h3 className="font-bold text-[var(--teal)]">In context</h3>
      <p className={"mt-1 leading-7 " + muted}>{study.introduction}</p>
      <div className="flex flex-wrap gap-x-5 text-sm font-bold text-[var(--teal)]">
        <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#understanding"
          lang={language} dir={guide?.dir}>{checkLabels[language].title} ↓</a>
        {lessons && <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#lesson-languages" lang={language} dir={t.dir}>{language === "en" ? "Read or listen in six languages" : t.listen} ↓</a>}
      </div>
    </div>}
    {!plain && sections && <div role="group" aria-label="Guided sections"
      className={"mt-4 grid gap-1.5 @md:gap-3 " + (sections.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
      {sections.map((part, i) => <button key={part.first} aria-pressed={i === step}
        onClick={() => choose(verses.findIndex(item => Number(item.number) === part.first))}
        className={"min-h-12 rounded-xl border p-2 text-center @md:p-3 @md:text-left " + (i === step ? active : inactive)}>
        <span className="block text-xs font-bold tracking-wide @md:text-sm">{range(part)}</span>
        <span className="mt-1 hidden font-medium leading-tight text-[var(--text-primary)] @lg:block">{part.title}</span>
      </button>)}
    </div>}
    {!plain && <p className="sr-only" role="status">{verse.reference} selected. {section?.question ?? lenses[lens].question}</p>}
    <div className={plain ? "mx-auto mt-5 max-w-3xl" : "mt-5 @3xl:grid @3xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,1fr)] @3xl:gap-x-6"}
      style={{ gridTemplateRows: "repeat(" + verses.length + ", max-content) 1fr" }}>
      {verses.map((item, i) => {
        const selected = index === i;
        const connected = section && contains(section, item.number);
        const line = <><span className={"pt-1 text-center font-sans text-sm font-bold tabular-nums " +
          (selected && !plain ? "text-[var(--accent-hover)]" : "text-[var(--teal)]")}>{item.number}</span>
          <span className="ga-reading-copy font-serif text-lg leading-8 @lg:text-xl @lg:leading-9">{plain ? item.text : <Line text={item.text} trace={trace} />}</span></>;
        const textStyle = "grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-2 rounded-xl py-3 pr-3";
        if (plain) return <p className={textStyle} key={item.reference}>{line}</p>;
        return <Fragment key={item.reference}>
          <button id={"passage-line-" + i} aria-pressed={selected} onClick={() => choose(i)}
            className={textStyle + " my-0.5 w-full scroll-mt-24 scroll-mb-44 border-l-[3px] text-left @3xl:col-start-1 @3xl:scroll-mb-24 " +
              (selected ? "border-[var(--accent)] bg-[var(--accent-glow)]" :
                connected ? "border-[var(--teal)] bg-[var(--teal-glow)] hover:bg-white/10" : "border-transparent hover:bg-white/5")}>
            {line}
          </button>
          {selected && panel}
        </Fragment>;
      })}
    </div>
    <p className={"mt-5 text-sm " + muted}>World English Bible · Public domain</p>
    {study && !plain && <UnderstandingCheck study={guide ? { ...study, ...guide.check } : study}
      locale={language} reference={guide?.reference ?? reading.reference}
      onReview={() => choose(verses.findIndex(item => Number(item.number) === study.evidence))} />}
    {lessons && <nav dir={t.dir} lang={language} aria-labelledby="lesson-languages" className="mt-7">
      <h2 id="lesson-languages" tabIndex={-1} className="ga-display scroll-mt-24 text-2xl text-[var(--cream)]">{t.listen}</h2>
      <p className={"mt-2 text-sm leading-6 " + muted}>{t.voices} {t.web}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {lessons.map(item => <Link key={item.lang} lang={item.lang} hrefLang={item.lang} dir={item.dir} prefetch={false}
          href={{ pathname: item.href, hash: "verse-" + verse.number }}
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] px-4 font-semibold text-[var(--teal)] hover:border-[var(--teal)]">
          {item.name}
        </Link>)}
      </div>
    </nav>}
    <ExploreFurther data={further} passage={reading.reference} verse={verse.reference} single={verses.length === 1} />
  </section>;
}
