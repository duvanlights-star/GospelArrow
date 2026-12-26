import { courseAlternates } from "@/lib/courses/alternates";
import { CourseLanguages } from "@/components/courses/CourseLanguages";
import { comparisonFor, passageKey } from "@/lib/study/pairs";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { CourseProgress } from "@/components/courses/CourseProgress";
import { CourseArt } from "@/components/courses/CourseArt";
import { VerseFocus } from "@/components/courses/VerseFocus";
import { Listen } from "@/components/gospel/Listen";
import { courses } from "@/lib/courses/curriculum";
import { courseSelection, lessonPath, mentorPath, leaderPath } from "@/lib/courses/paths";
import { allLessons, lessonText, passageFor } from "@/lib/courses/publication";
import { absoluteUrl } from "@/lib/seo";

type Props = { params: Promise<{ course: string; lesson: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return allLessons(); }

async function selection(props: Props) {
  const { course, lesson, invalid } = courseSelection(await props.params);
  const study = courses[course].lessons[lesson - 1];
  if (invalid || !study) notFound();
  return { course, lesson, study, url: absoluteUrl(lessonPath(course, lesson)) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { study, url, course, lesson } = await selection(props);
  const title = study.title + " · " + study.passage;
  const description = study.context;
  return { title, description, alternates: { canonical: url, languages: courseAlternates({ course, lesson }) },
    openGraph: { title, description, type: "article", url }, twitter: { title, description, card: "summary" } };
}

const heading = "ga-display text-[1.75rem] leading-tight text-[var(--cream)]";
const copy = "mt-3 text-lg leading-[1.85]";
const link = "inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export default async function LessonPage(props: Props) {
  const { course, lesson, study, url } = await selection(props);
  const volume = courses[course];
  return <AppShell pageHeader={{ eyebrow: "Bible courses", title: volume.title, description: study.passage }}>
    <article className="@container mx-auto max-w-[69rem] [overflow-wrap:anywhere]">
      <nav className="flex flex-wrap items-center justify-between gap-x-4 text-sm" aria-label="Course options">
        <Link className={link} href={`/courses#${course}`}>← All courses</Link>
        <a download className={link} href={`/courses/${course}/study.txt`}>Save all four lessons as text</a>
      </nav>
      <CourseLanguages locale="en" study={{ course, lesson }} />
      <header className="mt-3 flex items-center justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        <div className="min-w-0 p-5 @xl:p-7">
          <p className="text-sm font-bold text-[var(--teal)]">{volume.title} · Lesson {lesson} of {volume.lessons.length}</p>
          <h1 className="ga-display mt-3 text-4xl leading-[1.08] text-[var(--cream)] @3xl:text-5xl">{study.title}</h1>
          <p className="mt-3 text-lg font-bold text-[var(--accent-hover)]">{study.passage}</p>
        </div>
        <CourseArt course={course} className="me-6 hidden w-[34%] shrink-0 rounded-xl @3xl:block" />
      </header>
      <div className="mt-7 grid items-start gap-8 @4xl:grid-cols-[minmax(0,1fr)_16rem] @6xl:gap-12">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className={heading}>Before you read</h2>
            <p className={copy}>{study.context}</p>
            <div className="mt-4"><Listen key={url} locale="en" paragraphs={lessonText(study)} /></div>
          </section>
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 @xl:p-7">
            <h2 className={heading}>{study.passage}</h2>
            <p className="mt-1 text-sm font-semibold text-[var(--teal)]">World English Bible</p>
            <VerseFocus key={url} passage={study.passage} verses={passageFor(study)} url={url} />
            <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm">
              <Link href={`/explore?passage=${passageKey(study.passage)}`} prefetch={false} className={link}>Explore {study.passage} →</Link>
              <Link href={comparisonFor(study.passage)} prefetch={false} className={link}>Compare with a related passage →</Link>
            </div>
          </section>
          <section>
            <h2 className={heading}>What do you notice?</h2>
            <p className={copy}>{study.observe}</p>
            <details className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--teal-glow)] px-5">
              <summary className="min-h-12 cursor-pointer py-3 font-semibold text-[var(--teal)] hover:underline">A closer look at the passage</summary>
              <p className="pb-5 text-lg leading-[1.85]">{study.explore}</p>
            </details>
          </section>
          <section>
            <h2 className={heading}>For reflection or discussion</h2>
            <p className={copy}>{study.discuss}</p>
          </section>
          <section>
            <h2 className={heading}>Putting it into practice</h2>
            <p className={copy}>{study.practice}</p>
            <h3 className="mt-5 text-lg font-bold text-[var(--accent-hover)]">A prayer, if you wish</h3>
            <p className={copy}>{study.prayer}</p>
          </section>
          <section className="rounded-2xl border border-[var(--border-subtle)] p-5">
            <h2 className={heading}>With a mentor</h2>
            <p className={copy}>{study.mentor}</p>
            <div className="mt-2 flex flex-wrap gap-x-6 text-sm">
              <Link className={link} href={mentorPath(course, lesson)} prefetch={false}>Prepare a mentoring conversation</Link>
              <Link className={link} href={leaderPath(course, lesson)} prefetch={false}>Open the leader guide</Link>
            </div>
          </section>
          <CourseProgress key={url} course={course} lesson={lesson} />
        </div>
        <aside className="min-w-0 rounded-xl bg-[var(--bg-secondary)] p-5">
          <h2 className="font-bold text-[var(--cream)]">In this course</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{volume.goal}</p>
          <ol className="mt-3 divide-y divide-[var(--border-subtle)]">
            {volume.lessons.map((item, index) => <li key={item.passage}>
              <Link href={lessonPath(course, index + 1)} prefetch={false} aria-current={index + 1 === lesson ? "page" : undefined}
                className="flex min-h-11 items-baseline gap-2 py-3 text-sm leading-6 hover:underline aria-[current=page]:font-bold aria-[current=page]:text-[var(--accent-hover)]">
                <span>{index + 1}.</span> {item.title}
              </Link>
            </li>)}
          </ol>
          <Link className={link + " mt-2 text-sm"} href="/courses#schedule">Plan your weeks</Link>
        </aside>
      </div>
    </article>
  </AppShell>;
}
