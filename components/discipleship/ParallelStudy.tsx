"use client";

import type { ReactNode } from "react";
import { useLanguagePair } from "./LanguagePair";
import { isLanguage, languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { studyLabels } from "@/lib/discipleship/labels";
import { scriptureLink } from "@/lib/discipleship/scripture";
import type { SessionId, Study } from "@/lib/discipleship/sessions";

type Props = {
  locale: GuideLanguage;
  id: SessionId;
  studies: Record<GuideLanguage, Study>;
  children: ReactNode;
};

export function ParallelStudy({ locale, id, studies, children }: Props) {
  const { partner, setPartner } = useLanguagePair();
  const displayed = partner ? [locale, partner] : [locale];
  const ui = studyLabels[locale];

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] py-5 print:hidden">
      <label className="flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold">
        {ui.compare}
        <select value={partner} onChange={event => {
          const value = event.target.value;
          setPartner(isLanguage(value) && value !== locale ? value : "");
        }} className="min-h-11 max-w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-tertiary)] px-3 py-2 text-base">
          <option value="">{ui.single}</option>
          {localeIds.filter(other => other !== locale).map(other =>
            <option key={other} value={other} lang={other} dir={languages[other].dir}>{languages[other].name}</option>)}
        </select>
      </label>
      <p role="status" className="sr-only">
        {partner && <span lang={partner} dir={languages[partner].dir}>{languages[partner].name} · {studies[partner].title}</span>}
      </p>
    </div>
    <div data-bilingual={!!partner}>
      <div className="study-pair">
        {displayed.map(lang => {
          const info = languages[lang];
          const link = scriptureLink(lang, id);
          return <div key={lang} lang={lang} dir={info.dir} className="min-w-0">
            {partner && <p className="mb-2 font-semibold text-[var(--accent-hover)]">{info.name} · {studies[lang].title}</p>}
            {link && <a href={link.url} referrerPolicy="no-referrer" rel="noreferrer" hrefLang={lang}
              className="inline-flex min-h-11 flex-wrap items-center gap-x-2 font-bold text-[var(--teal)] underline underline-offset-4 hover:text-[var(--text-primary)]">
              <span>{studyLabels[lang].read} · <bdi>{studies[lang].reference}</bdi></span>
              <bdi dir="ltr" className="text-sm">Bible.com · {link.code} <span aria-hidden="true">↗</span></bdi>
            </a>}
          </div>;
        })}
      </div>
      {children}
      {(["summary", "question", "practice", "prayer"] as const).map(field =>
        <section key={field} className="study-pair" data-part={field}>
          {displayed.map(lang => <div key={lang} lang={lang} dir={languages[lang].dir}>
            <h2>{partner && <span className="sr-only">{languages[lang].name} · </span>}{studyLabels[lang][field === "summary" ? "reflect" : field]}</h2>
            <p>{studies[lang][field]}</p>
          </div>)}
        </section>)}
    </div>
  </>;
}
