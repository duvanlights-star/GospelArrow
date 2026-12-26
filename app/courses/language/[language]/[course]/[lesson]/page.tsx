import Link from "next/link";
import { notFound } from "next/navigation";
import { languages, isLanguage } from "@/lib/gospel/languages";
import { courseSelection } from "@/lib/courses/paths";
import { allLessons } from "@/lib/courses/publication";
import { courseWords, translatedPath, cataloguePath } from "@/lib/courses/language";
import { courseAlternates, translatedLocales } from "@/lib/courses/alternates";
import { localLesson } from "@/lib/courses/localized";
import { guides } from "@/lib/courses/translations";
import { studyLabels, localNumber } from "@/lib/discipleship/labels";
import { comparisonFor } from "@/lib/study/pairs";
import { TranslatedReader, StudyReference, readerLink } from "@/components/courses/TranslatedReader";
import { CourseArt } from "@/components/courses/CourseArt";
import { Listen } from "@/components/gospel/Listen";

type Props = { params: Promise<{ language: string; course: string; lesson: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return translatedLocales.flatMap(language => allLessons().map(study => ({ language, ...study })));
}

async function selection(props: Props) {
  const params = await props.params;
  const { course, lesson, invalid } = courseSelection(params);
  const locale = params.language;
  if (!isLanguage(locale) || locale === "en" || invalid) notFound();
  return { locale, course, lesson };
}

export async function generateMetadata(props: Props) {
  const { locale, course, lesson } = await selection(props);
  const links = courseAlternates({ course, lesson });
  const item = guides[locale][course].lessons[lesson - 1];
  const title = item.title + " · " + item.reference;
  const description = item.observe;
  return { title, description, alternates: { canonical: links[locale], languages: links },
    openGraph: { title, description, type: "article", locale: languages[locale].region, url: links[locale] },
    twitter: { title, description, card: "summary" } };
}

export default async function TranslatedCourseLesson(props: Props) {
  const { locale, course, lesson } = await selection(props);
  const { item, english, edition, path, sections, narration, verses } = localLesson(locale, course, lesson);
  const volume = guides[locale][course];
  const ui = courseWords[locale];
  const labels = studyLabels[locale];
  const lang = languages[locale];
  return <TranslatedReader locale={locale} study={{ course, lesson }}>
    <article>
      <header className="mt-3 flex items-center justify-between gap-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 sm:p-7">
        <div>
          <p className="font-semibold text-[var(--teal)]">{volume.title} · {ui.lesson} {localNumber(locale, lesson)}</p>
          <h1 className="ga-display mt-3 text-4xl leading-tight text-[var(--cream)] sm:text-5xl">{item.title}</h1>
          <p className="mt-3 text-lg font-bold text-[var(--accent-hover)]"><StudyReference value={item.reference} /></p>
        </div>
        <CourseArt course={course} className="hidden w-[32%] shrink-0 rounded-xl sm:block" />
      </header>
      <div className="my-5 print:hidden"><Listen locale={locale} key={path} paragraphs={narration} /></div>
      <section className="rounded-2xl bg-[var(--teal-glow)] p-5 sm:p-6">
        <h2 className="ga-display text-2xl text-[var(--cream)]">{labels.read}</h2>
        <a className={readerLink + " my-2 flex-wrap"} href={edition.url} rel="noreferrer">
          <StudyReference value={item.reference} /> · <bdi> Bible.com ({edition.code}) ↗</bdi>
        </a>
        <details>
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">{lang.bible} · <bdi lang="en" dir="ltr">{english.passage} · World English Bible</bdi></summary>
          <blockquote lang="en" dir="ltr" className="mt-2 text-start font-serif text-xl leading-[1.85]">
            {verses.map(verse => <span key={verse.number}><sup className="font-sans text-xs font-bold text-[var(--teal)]">{verse.number}</sup> {verse.text} </span>)}
          </blockquote>
        </details>
      </section>
      {sections.map(section => <section key={section.heading} className="mt-7">
        <h2 className="ga-display text-2xl leading-snug text-[var(--cream)]">{section.heading}</h2>
        <p className="mt-2 text-lg leading-[1.85]">{section.text}</p>
      </section>)}
      <div className="mt-4 flex flex-wrap gap-x-5 print:hidden">
        <a className={readerLink} download href={cataloguePath(locale) + "/" + course + "/study.txt"}>↓ {labels.save}</a>
        <Link className={readerLink} href={comparisonFor(english.passage)} prefetch={false}>{ui.tools}</Link>
      </div>
    </article>
    <nav aria-label={volume.title} className="mt-5 grid gap-2 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2 print:hidden">
      {volume.lessons.map((row, i) => <Link key={row.title} prefetch={false} href={translatedPath(locale, course, i + 1)}
        aria-current={i + 1 === lesson ? "page" : undefined}
        className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold hover:underline aria-[current=page]:bg-[var(--teal-glow)] aria-[current=page]:text-[var(--teal)]">
        {localNumber(locale, i + 1)} · {row.title}
      </Link>)}
    </nav>
  </TranslatedReader>;
}
