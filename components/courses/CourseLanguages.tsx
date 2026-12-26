import Link from "next/link";
import { languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { cataloguePath, translatedPath } from "@/lib/courses/language";
import type { CourseId } from "@/lib/courses/curriculum";

export function CourseLanguages({ locale, study }: { locale: GuideLanguage; study?: { course: CourseId; lesson: number } }) {
  return <nav aria-label={languages[locale].choose} className="@container print:hidden">
    <div className="grid grid-cols-3 gap-x-1 text-[.8rem] font-semibold text-[var(--text-secondary)] @sm:text-sm @lg:flex @lg:flex-wrap @lg:gap-x-5">
      {localeIds.map(id => <Link key={id} lang={id} hrefLang={id} dir={languages[id].dir} aria-current={id === locale ? "page" : undefined}
        prefetch={false} href={study ? translatedPath(id, study.course, study.lesson) : cataloguePath(id)}
        className="inline-flex min-h-11 items-center justify-center underline-offset-[6px] hover:text-[var(--cream)] hover:underline aria-[current=page]:text-[var(--accent-hover)] aria-[current=page]:underline">
        {languages[id].name}
      </Link>)}
    </div>
  </nav>;
}
