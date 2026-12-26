"use client";

import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { StudyLanguagePicker, useGuideLanguage } from "@/components/study/StudyLanguage";
import { translatedCare, careForVerse } from "@/lib/explore/care";
import { memorisePath } from "@/lib/explore/links";
import { scriptureHref } from "@/lib/learn/scripture";
import { memoryLabels } from "@/lib/memory/labels";
import type { memorySelection } from "@/lib/memory/selection";
import { comparisonLink, withLanguage } from "@/lib/study/navigation";
import { studyPairs } from "@/lib/study/pairs";
import { Collection } from "./Collection";
import { Practice } from "./Practice";

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] underline-offset-4 hover:underline";

function alternative(id: string) {
  if (id === "micah-6-7") return ["Micah 6:8", "Micah 6:6–8"];
  if (id.startsWith("genesis-39-") && id !== "genesis-39-21") return ["Genesis 39:21", "Genesis 39:7–23"];
  if (id === "matthew-18-6") return ["Matthew 18:5", "Matthew 18:5–6"];
  if (id === "matthew-5-43") return ["Matthew 5:44", "Matthew 5:43–48"];
}

export function MemoryReader({ selection, references, starters, children }: {
  selection: ReturnType<typeof memorySelection>; references: string[]; starters: string[]; children: ReactNode;
}) {
  const { verse, passage, id, invalid, invalidOrigin, explore, wider } = selection;
  const [language] = useGuideLanguage();
  const t = memoryLabels(language);
  const guidance = translatedCare(passage.reference, language) ?? careForVerse(verse.reference, language);
  const other = alternative(id);
  const pair = studyPairs.find(item => item.left === passage.reference || item.right === passage.reference);
  const study = pair ? comparisonLink(pair.left, pair.right, language, { passage: passage.reference, verse: verse.reference })
    : language === "en" ? "/study-tools" : `/study-tools?lang=${language}` as const;
  return <article lang={language} dir={t.dir} className="@container mx-auto max-w-6xl [overflow-wrap:anywhere]">
    <header className="mb-5 flex items-center justify-between gap-6">
      <div>
        <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @xl:text-5xl">{t.memory}</h1>
        <p className="mt-2 max-w-xl leading-7 text-[var(--text-secondary)]">{t.intro}</p>
        <div className="mt-3"><StudyLanguagePicker path={memorisePath(passage.reference, verse.reference)} /></div>
        <div className="mt-1 flex flex-wrap gap-x-5">
          <a className={link} href="#choose">{t.choose} ↓</a>
          <a className={link} href="#saved">{t.saved} ↓</a>
        </div>
      </div>
      {children}
    </header>
    {invalid && <p role="status" lang="en" dir="ltr" className="mb-4 text-sm leading-6 text-[var(--accent-hover)]">
      That reference isn’t in these readings. Try {verse.reference} or <a className="font-bold underline" href="#choose">choose another verse</a>.
    </p>}
    {invalidOrigin && <p role="status" lang="en" dir="ltr" className="mb-4 text-sm leading-6 text-[var(--accent-hover)]">
      The linked passage didn’t match this verse. Showing {passage.reference} for context.
    </p>}
    <div className="grid min-w-0 items-start gap-6 @4xl:grid-cols-[minmax(0,1.65fr)_minmax(18rem,1fr)] @5xl:gap-8">
      <Practice key={id} verse={verse}>
        {guidance && <aside aria-labelledby="reading-guide" className="mt-4 rounded-xl border-s-4 border-[#8a5e27] bg-white/50 px-4 pt-3 text-sm leading-6">
          <h3 id="reading-guide" className="font-bold text-[#754a1a]">{t.before}</h3>
          <p className="mt-1">{guidance}</p>
          <div className="flex flex-wrap gap-x-5 font-bold text-[#25513b] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:gap-x-1 [&>a]:underline [&>a]:underline-offset-4">
            {other && <Link prefetch={false} href={`${withLanguage(memorisePath(other[1], other[0]), language)}#verse`}>
              {language === "en" ? "Practise " + other[0] + " →" : <>{t.practise} <bdi dir="ltr" lang="en">{other[0]}</bdi> {t.arrow}</>}
            </Link>}
            <a href="#choose">{t.another}</a>
          </div>
        </aside>}
        <details className="mt-4 rounded-xl border border-[#2f4d38]/40 px-4">
          <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[#264731]">{t.context} · <bdi lang="en" dir="ltr">{passage.reference}</bdi></summary>
          <p lang="en" dir="ltr" className="text-sm text-[#46593f]">World English Bible{passage.verses.length === 1 && " · This selection contains one verse."}</p>
          <blockquote dir="ltr" lang="en" className="my-3 space-y-3">
            {passage.verses.map(line => (
              <p key={line.reference} aria-current={line.reference === verse.reference ? "true" : undefined}
                className="ga-reading-copy font-serif text-lg leading-8 aria-[current=true]:border-s-2 aria-[current=true]:border-[#8a5e27] aria-[current=true]:ps-3 aria-[current=true]:font-semibold">
                <sup className="font-sans text-xs font-semibold text-[#25513b]">{line.number}</sup> {line.text}
              </p>
            ))}
          </blockquote>
        </details>
        <div className="mt-1 flex flex-wrap gap-x-5 text-sm font-bold text-[#25513b] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:flex-wrap [&>a]:items-center [&>a]:gap-x-1 [&>a]:underline [&>a]:underline-offset-4">
          <Link href={withLanguage(explore, language) as Route} prefetch={false}>
            {language === "en" ? "Open " + passage.reference + " in Explore →" : <>{t.explore} <bdi dir="ltr" lang="en">{passage.reference}</bdi> {t.arrow}</>}
          </Link>
          {!wider && passage.verses.length === 1 && <a href={scriptureHref(verse.reference.split(":")[0])} target="_blank" rel="noreferrer">{t.chapter} ↗</a>}
          {wider && <Link href={withLanguage(wider.href, language) as Route} prefetch={false}>{t.wider} · <bdi dir="ltr" lang="en">{wider.reference}</bdi></Link>}
          <Link prefetch={false} href="/today">{t.today}</Link>
        </div>
      </Practice>
      <Collection key={"deck-" + id} id={id} references={references} starters={starters} />
    </div>
    <nav className="mt-6 flex flex-wrap gap-x-6 border-t border-white/10 pt-3" aria-label={t.keep}>
      <Link className={link} prefetch={false} href="/learn/journey" lang="en" dir="ltr">My discipleship journey →</Link>
      <Link className={link} prefetch={false} href="/learn/path">{t.path} {t.arrow}</Link>
      <Link className={link} prefetch={false} href={study}>{language === "en" ? "Bible study tools" : t.compare} {t.arrow}</Link>
    </nav>
  </article>;
}
