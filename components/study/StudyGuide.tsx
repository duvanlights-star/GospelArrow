"use client";

import dynamic from "next/dynamic";
import { useGuideLanguage } from "./StudyLanguage";
import { deskLabels } from "@/lib/study/desk-labels";
import type { Connection } from "@/lib/study/connections";
import type { GuideLanguage } from "@/lib/gospel/languages";
import type { studyPairs } from "@/lib/study/pairs";

export type GuideData = {
  titles: Record<string, Partial<Record<GuideLanguage, string>>>;
  first?: { name: string; versions: Partial<Record<GuideLanguage, Connection>> };
};

const OtherGuide = dynamic(() => import("./OtherGuide"));

export function StudyIntro() {
  const [language] = useGuideLanguage();
  const t = deskLabels(language);
  return <div dir={t.dir} lang={language}>
    <h1 className="ga-display mt-3 text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{t.title}</h1>
    <p className="mt-3 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">{t.intro}</p>
  </div>;
}

export function StudyGuide({ pair, data }: { pair?: (typeof studyPairs)[number]; data: GuideData }) {
  const [language] = useGuideLanguage();
  const t = deskLabels(language);
  if (!pair) return <p className="font-semibold">{t.customQuestion}</p>;
  const guide = data.first?.name === pair.title ? data.first.versions[language] : undefined;
  if (guide) return <ConnectionPrompt guide={guide} />;
  if (data.titles[pair.title]) return <OtherGuide left={pair.left} right={pair.right} />;
  return <div dir="ltr" lang="en" className="space-y-2">
    <p>{pair.context}</p>
    <p className="font-semibold text-[var(--cream)]">{pair.question}</p>
  </div>;
}

export function ConnectionPrompt({ guide }: { guide: Connection }) {
  const [language] = useGuideLanguage();
  const t = deskLabels(language);
  return <div className="space-y-3">
    <p className="text-sm font-bold text-[var(--teal)]">{t.connection}</p>
    <h3 className="ga-display text-2xl leading-tight text-[var(--cream)]">{guide.title}</h3>
    <p>{guide.context}</p>
    <p className="font-semibold text-[var(--cream)]">{guide.question}</p>
    <details className="border-t border-white/15">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[var(--accent-hover)]">{t.interpretation}</summary>
      <p>{guide.interpretation}</p>
      <dl className="mt-3 space-y-3">
        <div><dt className="font-bold text-[var(--teal)]">{t.family}</dt><dd>{guide.family}</dd></div>
        <div><dt className="font-bold text-[var(--teal)]">{t.group}</dt><dd>{guide.group}</dd></div>
      </dl>
    </details>
  </div>;
}
