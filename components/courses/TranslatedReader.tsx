import Link from "next/link";
import { ReaderHeader } from "@/components/gospel/ReaderHeader";
import { CourseLanguages } from "./CourseLanguages";
import { TranslatedProgress } from "./TranslatedProgress";
import { cataloguePath, courseWords, type CourseLanguage } from "@/lib/courses/language";
import { guides } from "@/lib/courses/translations";
import { languages } from "@/lib/gospel/languages";
import { studyLabels } from "@/lib/discipleship/labels";
import type { CourseId } from "@/lib/courses/curriculum";

export const readerLink = "inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white";
export function StudyReference({ value }: { value: string }) {
  const index = value.lastIndexOf(" ") + 1;
  return <bdi>{value.slice(0, index)}<bdi dir="ltr" className="[unicode-bidi:isolate-override]">{value.slice(index)}</bdi></bdi>;
}

export function TranslatedReader({ locale, study, numbers, children }: {
  locale: CourseLanguage; study?: { course: CourseId; lesson: number }; numbers?: readonly string[]; children: React.ReactNode;
}) {
  const language = languages[locale];
  const volumes = guides[locale];
  const titles = { promise: volumes.promise.title, jesus: volumes.jesus.title, church: volumes.church.title };
  const progress = <TranslatedProgress locale={locale} titles={titles} study={study} />;
  return <div id="top" lang={locale} dir={language.dir} className="mx-auto max-w-[74rem] px-4 pb-16 [overflow-wrap:anywhere] sm:px-7">
    <ReaderHeader locale={locale}><CourseLanguages locale={locale} study={study} numbers={numbers} /></ReaderHeader>
    <main id="guide" tabIndex={-1} className={study ? "mx-auto max-w-3xl" : ""}>
      {study ? <>
        <Link prefetch={false} href={cataloguePath(locale)} className={readerLink + " mt-3 text-sm print:hidden"}>{courseWords[locale].title}</Link>
        {children}
        {progress}
      </> : <>
        <header className="mt-8 max-w-3xl">
          <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] sm:text-5xl">{courseWords[locale].title}</h1>
          <p className="mt-4 text-lg leading-8">{courseWords[locale].intro}</p>
        </header>
        {progress}
        {children}
      </>}
    </main>
    <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-6 border-t border-[var(--border-subtle)] py-4 text-sm print:hidden">
      <Link prefetch={false} href={`/discipleship/${locale}/follow`} className={readerLink}>{studyLabels[locale].course}</Link>
      <Link prefetch={false} href={`/gospel/${locale}`} className={readerLink}>{studyLabels[locale].gospel}</Link>
      <a href="#top" className={readerLink}>{language.top} ↑</a>
    </footer>
  </div>;
}
