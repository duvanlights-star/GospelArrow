import Link from "next/link";
import { notFound } from "next/navigation";
import { languages, isLanguage } from "@/lib/gospel/languages";
import { courseWords, translatedPath, cataloguePath } from "@/lib/courses/language";
import { courseAlternates, translatedLocales } from "@/lib/courses/alternates";
import { courseIds } from "@/lib/courses/curriculum";
import { guides } from "@/lib/courses/translations";
import { studyLabels, localNumber } from "@/lib/discipleship/labels";
import { TranslatedReader, StudyReference, readerLink } from "@/components/courses/TranslatedReader";
import { CourseArt } from "@/components/courses/CourseArt";

type Props = { params: Promise<{ language: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return translatedLocales.map(language => ({ language })); }

async function selection(props: Props) {
  const { language } = await props.params;
  if (!isLanguage(language) || language === "en") notFound();
  return language;
}

export async function generateMetadata(props: Props) {
  const locale = await selection(props);
  const links = courseAlternates();
  const ui = courseWords[locale];
  const title = ui.title;
  const description = ui.intro;
  return { title, description, alternates: { canonical: links[locale], languages: links },
    openGraph: { title, description, locale: languages[locale].region, url: links[locale] },
    twitter: { title, description, card: "summary" } };
}

export default async function TranslatedCourses(props: Props) {
  const locale = await selection(props);
  return <TranslatedReader locale={locale}>
    <div className="grid gap-5 lg:grid-cols-3">
      {courseIds.map(course => {
        const volume = guides[locale][course];
        return <section key={course} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
          <CourseArt course={course} className="w-full" />
          <div className="flex flex-1 flex-col p-5">
            <h2 className="ga-display mb-4 text-3xl leading-tight text-[var(--cream)]">{volume.title}</h2>
            <ol className="mt-auto divide-y divide-[var(--border-subtle)]">
              {volume.lessons.map((item, index) => <li key={item.reference}>
                <Link prefetch={false} href={translatedPath(locale, course, index + 1)}
                  className="group flex items-start gap-3 py-3.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--teal-glow)] font-bold text-[var(--teal)]">{localNumber(locale, index + 1)}</span>
                  <span><span className="block font-semibold leading-7 group-hover:underline">{item.title}</span>
                    <span className="mt-1 block text-[var(--text-secondary)]"><StudyReference value={item.reference} /></span></span>
                </Link>
              </li>)}
            </ol>
            <a download className={readerLink + " mt-3 text-sm"} href={cataloguePath(locale) + "/" + course + "/study.txt"}>
              ↓ {studyLabels[locale].save}<span className="sr-only"> · {volume.title}</span>
            </a>
          </div>
        </section>;
      })}
    </div>
  </TranslatedReader>;
}
