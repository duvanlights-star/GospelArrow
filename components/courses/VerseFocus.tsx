"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { CourseLanguage } from "@/lib/courses/language";
import { localNumber } from "@/lib/discipleship/labels";
import { checkPath, explorePath, memorisePath } from "@/lib/explore/links";
import { chooseVerse, useCourseVerse } from "./useCourseVerse";
import { CopyText } from "./CopyText";

type Passage = { passage: string; verses: readonly { number: string; text: string }[] };
const links = "mt-2 flex flex-wrap items-center gap-x-5 text-sm font-semibold text-[var(--teal)] print:hidden [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4";

function VerseText({ verses, number }: Pick<Passage, "verses"> & { number: string }) {
  return <blockquote lang="en" dir="ltr" className="mt-4 text-start leading-[1.85] [font-family:Georgia,serif] text-[1.27rem]">
    {verses.map(verse => <span key={verse.number} id={"verse-" + verse.number} tabIndex={-1}
      aria-current={verse.number === number ? "true" : undefined}
      className="scroll-mt-28 rounded-sm aria-[current=true]:bg-[var(--accent-glow)] aria-[current=true]:underline aria-[current=true]:decoration-[var(--accent)] aria-[current=true]:underline-offset-4">
      <sup className="font-sans text-xs font-bold text-[var(--teal)]">{verse.number}</sup> {verse.text} </span>)}
  </blockquote>;
}

const words = {
  en: { choose: "Choose a verse to discuss", all: "All verses", verse: "Verse" },
  es: { choose: "Elige un versículo", all: "Todos los versículos", verse: "Versículo",
    explore: "Explorar en inglés", memorise: "Memorizar en inglés", check: "Comprobar la comprensión en inglés" },
  pt: { choose: "Escolha um versículo", all: "Todos os versículos", verse: "Versículo",
    explore: "Explorar em inglês", memorise: "Memorizar em inglês", check: "Verificar a compreensão em inglês" },
  fr: { choose: "Choisissez un verset", all: "Tous les versets", verse: "Verset",
    explore: "Explorer en anglais", memorise: "Mémoriser en anglais", check: "Vérifier sa compréhension en anglais" },
  sw: { choose: "Chagua mstari", all: "Mistari yote", verse: "Mstari",
    explore: "Chunguza kwa Kiingereza", memorise: "Kariri kwa Kiingereza", check: "Pima uelewa wako kwa Kiingereza" },
  ar: { choose: "اختر آية", all: "جميع الآيات", verse: "الآية",
    explore: "استكشف بالإنجليزية", memorise: "احفظ الآية بالإنجليزية", check: "تحقّق من فهمك بالإنجليزية" },
};

function VerseChooser({ verses, number, locale }: Pick<Passage, "verses"> & { number: string; locale: keyof typeof words }) {
  const ui = words[locale];
  return <label className="flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-[var(--cream)] print:hidden">
    {ui.choose}
    <select value={number} onChange={event => chooseVerse(event.currentTarget.value)}
      className="ga-control min-h-11 max-w-full px-3 py-1 text-[var(--text-primary)]">
      <option value="">{ui.all}</option>
      {verses.map(verse => <option key={verse.number} value={verse.number}>
        {ui.verse} {localNumber(locale, Number(verse.number))}
      </option>)}
    </select>
  </label>;
}

export function TranslatedPassage({ passage, verses, heading, locale }: Passage & { locale: CourseLanguage; heading: string }) {
  const number = useCourseVerse(verses.map(verse => verse.number));
  const reference = number ? passage.split(":")[0] + ":" + number : undefined;
  const ui = words[locale];
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // A translated lesson normally folds the English text away. Deep links
    // reveal the selected line even when navigation preceded hydration.
    if (!number || !details.current) return;
    details.current.open = true;
    if (document.activeElement?.tagName !== "SELECT") {
      document.getElementById("verse-" + number)?.scrollIntoView({ block: "center" });
    }
  }, [number]);

  return <>
    <div className="mt-3"><VerseChooser verses={verses} number={number} locale={locale} /></div>
    <details ref={details}>
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">{heading} · <bdi lang="en" dir="ltr">{passage} · World English Bible</bdi></summary>
      <VerseText verses={verses} number={number} />
    </details>
    <div className={links}>
      <Link prefetch={false} href={explorePath(passage, reference)}>{ui.explore} · <bdi lang="en" dir="ltr">{reference ?? passage}</bdi></Link>
      {reference && <Link prefetch={false} href={memorisePath(passage, reference)}>{ui.memorise}</Link>}
      <Link prefetch={false} href={checkPath(passage, reference)}>{ui.check}</Link>
    </div>
  </>;
}

export function VerseFocus({ passage, verses, url }: Passage & { url: string }) {
  const number = useCourseVerse(verses.map(verse => verse.number));
  const focus = verses.find(verse => verse.number === number);
  const chapter = passage.split(":")[0];
  const reference = focus ? chapter + ":" + number : undefined;
  return <div>
    <VerseText verses={verses} number={number} />
    <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 print:hidden">
      <VerseChooser verses={verses} number={number} locale="en" />
      <div role="status">{focus && <p className="my-4 leading-7">
        <strong className="text-[var(--teal)]">{chapter}:{number}</strong> {focus.text}
      </p>}</div>
      {focus && <>
        <p className="mb-3 text-sm leading-6 text-[var(--text-secondary)]">Read it alongside the surrounding verses. What would be easy to miss if you read this one alone?</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <CopyText label="Copy verse and link" text={focus.text + "\n" + chapter + ":" + number + " · World English Bible\n" + url + "#verse-" + number} />
          <Link className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4" href={memorisePath(passage, chapter + ":" + number)} prefetch={false}>Memorise {chapter}:{number}</Link>
        </div>
      </>}
      <div className={links}>
        <Link href={explorePath(passage, reference)} prefetch={false}>Explore {reference ?? passage} →</Link>
        <Link href={checkPath(passage, reference)} prefetch={false}>Check your understanding →</Link>
      </div>
    </div>
  </div>;
}
