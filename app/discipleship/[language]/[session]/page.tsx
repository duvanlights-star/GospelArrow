import { cataloguePath, courseWords } from "@/lib/courses/language";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudyArt } from "@/components/discipleship/StudyArt";
import { StudyProgress } from "@/components/discipleship/StudyProgress";
import { MeetingLink } from "@/components/discipleship/LanguagePair";
import { ParallelStudy } from "@/components/discipleship/ParallelStudy";
import { ReaderHeader } from "@/components/gospel/ReaderHeader";
import { GuideTools } from "@/components/gospel/GuideTools";
import { Listen } from "@/components/gospel/Listen";
import { isLanguage, guidePath, languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { sessionIds, sessions, passages, type Study } from "@/lib/discipleship/sessions";
import { studyPath } from "@/lib/discipleship/paths";
import { studyLabels, localNumber } from "@/lib/discipleship/labels";
import { isSession, studyMetadata, studyNarration, studyReading } from "@/lib/discipleship/course";
import { absoluteUrl } from "@/lib/seo";
import styles from "./lesson.module.css";

type Props = { params: Promise<{ language: string; session: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return localeIds.flatMap(language => sessionIds.map(session => ({ language, session })));
}

async function selection(props: Props) {
  const { language, session } = await props.params;
  if (!isLanguage(language) || !isSession(session)) notFound();
  return { locale: language, id: session };
}

export async function generateMetadata(props: Props) {
  const { locale, id } = await selection(props);
  return studyMetadata(locale, id);
}

export default async function SessionPage(props: Props) {
  const { locale, id } = await selection(props);
  const study = sessions[locale][id];
  const studies = Object.fromEntries(localeIds.map(lang => [lang, sessions[lang][id]])) as Record<GuideLanguage, Study>;
  const labels = studyLabels[locale];
  const language = languages[locale];
  const path = studyPath(locale, id);
  const url = absoluteUrl(path);
  const count = localNumber(locale, sessionIds.indexOf(id) + 1);
  const passage = studyReading(id);

  return <div lang={locale} dir={language.dir} className={styles.page} id="top">
    <ReaderHeader locale={locale} session={id} />
    <main id="guide" tabIndex={-1}>
      <nav className={styles.steps} aria-label={labels.course}>
        {sessionIds.map((slug, index) => <Link key={slug} href={studyPath(locale, slug)} prefetch={false}
          aria-current={id === slug ? "page" : undefined}>
          <span>{localNumber(locale, index + 1)}</span>
          <bdi>{sessions[locale][slug].reference}</bdi>
        </Link>)}
      </nav>
      <article>
        <header className={styles.hero}>
          <div>
            <p>{labels.course} · {labels.session} {count}</p>
            <h1>{study.title}</h1>
            <p>{study.reference}</p>
          </div>
          <StudyArt className={styles.art} />
        </header>
        <div className={styles.tools}>
          <Listen key={path} locale={locale} paragraphs={studyNarration(locale, id)} />
          <a download href={`/discipleship/${locale}/course.txt`}>
            <span aria-hidden="true">↓</span> {labels.save}
          </a>
        </div>
        <ParallelStudy key={path} locale={locale} id={id} studies={studies}>
          <details className={styles.scripture} open={locale === "en"}>
            <summary>{language.bible} · <bdi dir="ltr" lang="en">{passages[id]} · World English Bible</bdi></summary>
            <blockquote dir="ltr" lang="en">
              {passage.map(verse => <span key={verse.number}><sup>{verse.number}</sup> {verse.text} </span>)}
            </blockquote>
          </details>
        </ParallelStudy>
        <div className="my-7 print:hidden">
          <StudyProgress locale={locale} session={id} />
        </div>
        <section className={styles.group}>
          <h2>{language.share}</h2>
          <p>{labels.group}</p>
          <p>{labels.recap}</p>
          <div className="mt-3 print:hidden">
            <GuideTools key={path} locale={locale} url={url} sessionPath={path} />
          </div>
          <div className={styles.links}>
            <Link href={cataloguePath(locale)} prefetch={false}>{locale === "en" ? "Deeper Bible courses" : courseWords[locale].title}</Link>
            <MeetingLink locale={locale} id={id}>{labels.churches}</MeetingLink>
            <Link href={guidePath(locale)} prefetch={false}>{labels.gospel}</Link>
          </div>
        </section>
      </article>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] py-5 text-sm text-[var(--text-secondary)]">
      <span dir="ltr">{url}</span>
      <a className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] underline underline-offset-4 print:hidden" href="#top">{language.top} ↑</a>
    </footer>
  </div>;
}
