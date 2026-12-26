"use client";

import Link from "next/link";
import Form from "next/form";
import { useGuideLanguage } from "@/components/study/StudyLanguage";
import { studyLabels } from "@/lib/study/labels";
import { comparisonLink } from "@/lib/study/navigation";
import { passageKey } from "@/lib/study/pairs";
import { translatedPath } from "@/lib/courses/language";
import type { CourseId } from "@/lib/courses/curriculum";
import type { GuideLanguage } from "@/lib/gospel/languages";
import { scriptureHref } from "@/lib/learn/scripture";

export type FurtherStudy = {
  connections: { left: string; right: string; versions: { code: GuideLanguage; title: string; context: string }[] }[];
  compare?: string;
  options: string[];
  related?: { title: string; course: CourseId; number: number };
  devotional?: string;
};

export function ExploreFurther({ data, passage, verse, single }: {
  data: FurtherStudy; passage: string; verse: string; single: boolean;
}) {
  const [language] = useGuideLanguage();
  const t = studyLabels(language);
  const target = { passage, verse };
  return <div dir={t.dir} lang={language}>
    {data.connections.map(({ left, right, versions }) => {
      const guide = versions.find(item => item.code === language)!;
      return <section key={left + right} className="mt-6 max-w-3xl rounded-2xl border border-[var(--teal)]/30 p-5 leading-7">
        <p className="text-sm font-bold text-[var(--teal)]">{t.connection}</p>
        <h2 className="ga-display mt-1 text-2xl text-[var(--cream)]">{guide.title}</h2>
        <p className="mt-2">{guide.context}</p>
        <Link prefetch={false} href={comparisonLink(left, right, language, target)}
          className="mt-2 inline-flex min-h-11 flex-wrap items-center gap-x-1.5 font-bold text-[var(--teal)] underline underline-offset-4">
          {t.compare} · <bdi dir="ltr" lang="en">{left}</bdi> {t.and} <bdi dir="ltr" lang="en">{right}</bdi> {t.arrow}
        </Link>
      </section>;
    })}
    <nav aria-labelledby="keep-exploring" className="mt-8 border-t border-[var(--border-subtle)] pt-6">
      <h2 id="keep-exploring" className="ga-display text-2xl text-[var(--cream)]">{t.keep}</h2>
      {!data.compare && <Form action="/study-tools" prefetch={false}
        className="mt-4 flex flex-wrap items-end gap-3 text-sm font-bold">
        <input type="hidden" name="left" value={passageKey(passage)} />
        <label className="min-w-0 max-w-full text-[var(--text-secondary)]">{t.compareWith}
          <select name="right" required defaultValue="" className="ga-control mt-1.5 block min-h-12 w-full max-w-full px-3 text-[var(--text-primary)]">
            <option value="" disabled>{t.choose}</option>
            {data.options.filter(item => item !== passage).map(item => <option dir="ltr" lang="en" key={item} value={passageKey(item)}>{item}</option>)}
          </select>
        </label>
        {language !== "en" && <input type="hidden" name="lang" value={language} />}
        <input type="hidden" name="verse" value={passageKey(verse)} />
        <input type="hidden" name="side" value="left" />
        <button className="min-h-12 rounded-xl border border-[var(--teal)] px-5 text-[var(--teal)] hover:bg-[var(--teal-glow)]">{t.compare}</button>
      </Form>}
      <div className="mt-3 flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:flex-wrap [&>a]:items-center [&>a]:gap-x-1 [&>a]:underline [&>a]:underline-offset-4">
        {single && <a href={scriptureHref(passage.split(":")[0])} target="_blank" rel="noreferrer">{t.chapter} ↗</a>}
        {data.devotional && <a lang="en" dir="ltr" href={"/learn/offline?reading=" + data.devotional} download={"gospelarrow-" + data.devotional + ".txt"}>Download this Bible study (TXT) ↓</a>}
        {data.related && <Link prefetch={false} href={translatedPath(language, data.related.course, data.related.number)}>{t.lesson} · <bdi lang="en" dir="ltr">{data.related.title}</bdi></Link>}
        {data.compare && !data.connections.some(pair => pair.left === passage && pair.right === data.compare) &&
          <Link prefetch={false} href={comparisonLink(passage, data.compare, language, target)}>{t.compareWith} <bdi dir="ltr" lang="en">{data.compare}</bdi></Link>}
        <Link prefetch={false} href="/learn/path">{t.path}</Link>
        <Link prefetch={false} href="/courses">{t.allCourses}</Link>
      </div>
    </nav>
  </div>;
}
