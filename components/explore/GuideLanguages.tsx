"use client";

import { createContext, useContext, useState } from "react";
import { Listen } from "@/components/gospel/Listen";
import type { StudyLanguage } from "@/lib/explore/languages";
import type { Reading } from "@/lib/study/readings";
import { passageKey } from "@/lib/study/pairs";

// Keep the choice across passage changes and plain reading in this explorer.
// The language never needs to be written to a profile, storage or shared link.
const LanguageChoice = createContext<[string, (language: string) => void] | null>(null);

export function GuideLanguageProvider({ children }: { children: React.ReactNode }) {
  const choice = useState("en");
  return <LanguageChoice.Provider value={choice}>{children}</LanguageChoice.Provider>;
}

export function GuideLanguages({ guides, reading, verseUrl }: {
  guides: StudyLanguage[]; reading: Reading; verseUrl: string;
}) {
  const choice = useContext(LanguageChoice);
  if (!choice) throw new Error("Missing Explorer language provider");
  const [language, setLanguage] = choice;
  const guide = guides.find(item => item.locale === language);
  const text = guide && [guide.reference, ...(guide.note ? [guide.note] : []), guide.question, guide.reflection];
  const file = guide && text && [
    "GospelArrow · " + guide.heading, guide.locale === "ar" ? guide.reference.replace(/[٠-٩:–]+$/, "\u2066$&\u2069") : guide.reference,
    ...text.slice(1), guide.edition.url,
    guide.bible + " · World English Bible", reading.reference,
    ...reading.verses.map(verse => verse.number + "  " + verse.text),
    verseUrl,
  ].join("\r\n\r\n");

  return <section aria-label="Study languages" id="study-languages" className="mt-4 max-w-3xl scroll-mt-24">
    <label className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold text-[var(--teal)]">
      Study questions
      <select className="ga-control min-h-11 min-w-0 max-w-full rounded-xl px-3 text-base text-[var(--cream)]"
        lang={guide?.locale ?? "en"} dir={guide?.dir ?? "ltr"}
        value={language} onChange={event => setLanguage(event.target.value)}>
        <option value="en">English</option>
        {guides.map(item => <option key={item.locale} value={item.locale} dir={item.dir} lang={item.locale}>{item.name}</option>)}
      </select>
    </label>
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
