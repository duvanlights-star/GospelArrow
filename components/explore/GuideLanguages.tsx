"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { RememberLanguage } from "@/components/courses/RememberLanguage";
import { studyLanguage } from "@/lib/courses/study-language";
import { isLanguage, type GuideLanguage } from "@/lib/gospel/languages";
import { Listen } from "@/components/gospel/Listen";
import type { StudyLanguage } from "@/lib/explore/languages";
import type { TranslatedCheck } from "@/lib/explore/translated-checks";
import { checkLabels } from "@/lib/explore/check-labels";
import type { Reading } from "@/lib/study/readings";
import { passageKey } from "@/lib/study/pairs";

const LanguageChoice = createContext<[GuideLanguage, (language: string) => void] | null>(null);

export function GuideLanguageProvider({ children, linked }: { children: React.ReactNode; linked?: GuideLanguage }) {
  const active = useSyncExternalStore(studyLanguage.subscribe, studyLanguage.active, () => "en" as const);
  const [override, setOverride] = useState(linked);
  function choose(code: string) {
    if (!isLanguage(code)) return;
    setOverride(undefined);
    studyLanguage.select(code);
  }
  return <LanguageChoice.Provider value={[override ?? active, choose]}>{children}</LanguageChoice.Provider>;
}

export function useGuideLanguage() {
  const choice = useContext(LanguageChoice);
  if (!choice) throw new Error("Missing Explorer language provider");
  return choice;
}

export function GuideLanguages({ guides, reading, verseUrl, answer }: {
  guides: (StudyLanguage & { check: TranslatedCheck })[]; reading: Reading; verseUrl: string; answer: number;
}) {
  const [language, setLanguage] = useGuideLanguage();
  const guide = guides.find(item => item.locale === language);
  const text = guide && [guide.reference, ...(guide.note ? [guide.note] : []), guide.question, guide.reflection];
  const file = guide && text && [
    "GospelArrow · " + guide.heading, guide.locale === "ar" ? guide.reference.replace(/[٠-٩:–]+$/, "\u2066$&\u2069") : guide.reference,
    ...text.slice(1), guide.edition.url,
    guide.bible + " · World English Bible", reading.reference,
    ...reading.verses.map(verse => verse.number + "  " + verse.text),
    checkLabels[guide.locale].title, guide.check.question,
    guide.check.choices.map(choice => "○ " + choice).join("\r\n"),
    checkLabels[guide.locale].check, guide.check.choices[answer], guide.check.explanation,
    verseUrl + "&lang=" + guide.locale,
  ].join("\r\n\r\n");

  return <section aria-label="Study languages" id="study-languages" className="mt-4 max-w-3xl scroll-mt-24">
    <label className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold text-[var(--teal)]">
      Study questions
      <select className="ga-control min-h-11 min-w-0 max-w-full rounded-xl px-3 text-base text-[var(--cream)]"
        lang={guide?.locale ?? "en"} dir={guide?.dir ?? "ltr"}
        value={language} onChange={event => {
          const next = event.target.value;
          if (!isLanguage(next)) return;
          setLanguage(next);
          const link = new URL(verseUrl);
          if (next !== "en") link.searchParams.set("lang", next);
          window.history.replaceState(null, "", link.pathname + link.search);
        }}>
        <option value="en">English</option>
        {guides.map(item => <option key={item.locale} value={item.locale} dir={item.dir} lang={item.locale}>{item.name}</option>)}
      </select>
    </label>
    <RememberLanguage key={language} locale={language} />
    <p role="status" aria-atomic="true" className="sr-only" lang={guide?.locale ?? "en"} dir={guide?.dir ?? "ltr"}>
      {guide ? guide.heading + " · " + guide.reference : ""}
    </p>
    {guide && text && file && <div lang={guide.locale} dir={guide.dir} className="mt-3 space-y-3 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 leading-7 @lg:p-5">
      <h3 className="font-bold text-[var(--teal)]">{guide.heading}</h3>
      <a className="inline-flex min-h-11 flex-wrap items-center gap-1 font-bold underline underline-offset-4" href={guide.edition.url}
        target="_blank" rel="noopener noreferrer">{guide.read} · <bdi>{guide.reference.slice(0, guide.reference.lastIndexOf(" ") + 1)}
          <bdi dir="ltr" className="[unicode-bidi:isolate-override]">{guide.reference.slice(guide.reference.lastIndexOf(" ") + 1)}</bdi>
        </bdi> <bdi>({guide.edition.code} ↗)</bdi></a>
      {guide.note && <aside className="border-s-2 border-[var(--accent)] ps-3 text-sm leading-6"><strong>GospelArrow</strong> · {guide.note}</aside>}
      <p className="text-lg font-semibold leading-8 text-[var(--cream)]">{guide.question}</p>
      <p>{guide.reflection}</p>
      <Listen key={guide.locale} locale={guide.locale} paragraphs={text} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
        <span>{guide.bible} · <bdi>World English Bible</bdi></span>
        <a className="inline-flex min-h-11 items-center font-bold text-[var(--teal)] underline underline-offset-4"
          href={"data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + file)}
          download={"gospelarrow-" + passageKey(reading.reference) + "-" + guide.locale + ".txt"}>{guide.download} ↓</a>
      </div>
    </div>}
  </section>;
}
