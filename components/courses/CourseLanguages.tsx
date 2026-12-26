"use client";

import Link from "next/link";
import { languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { cataloguePath, translatedPath } from "@/lib/courses/language";
import type { CourseId } from "@/lib/courses/curriculum";
import { useCourseVerse } from "./useCourseVerse";
import { RememberLanguage } from "./RememberLanguage";
import { studyLanguage } from "@/lib/courses/study-language";

export function CourseLanguages({ locale, study, numbers = [] }: {
  locale: GuideLanguage; study?: { course: CourseId; lesson: number }; numbers?: readonly string[];
}) {
  const number = useCourseVerse(numbers);
  return <nav aria-label={languages[locale].choose} className="print:hidden">
    <div className="grid grid-cols-3 gap-x-1 text-[.8rem] font-semibold text-[var(--text-secondary)] min-[26rem]:text-sm sm:flex sm:flex-wrap sm:gap-x-5">
      {localeIds.map(id => <Link key={id} lang={id} hrefLang={id} dir={languages[id].dir} aria-current={id === locale ? "page" : undefined}
        prefetch={false} onNavigate={() => studyLanguage.select(id)} href={{
          pathname: study ? translatedPath(id, study.course, study.lesson) : cataloguePath(id),
          hash: study && number ? "verse-" + number : undefined,
        }}
        className="inline-flex min-h-11 items-center justify-center underline-offset-[6px] hover:text-[var(--cream)] hover:underline aria-[current=page]:text-[var(--accent-hover)] aria-[current=page]:underline">
        {languages[id].name}
      </Link>)}
    </div>
    <RememberLanguage key={locale} locale={locale} />
  </nav>;
}
