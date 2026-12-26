import { courseAlternates } from "@/lib/courses/alternates";
import { CourseLanguages } from "@/components/courses/CourseLanguages";
import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { CourseProgress } from "@/components/courses/CourseProgress";
import { CourseCalendar } from "@/components/courses/CourseCalendar";
import { CourseArt } from "@/components/courses/CourseArt";
import { courses, courseIds } from "@/lib/courses/curriculum";
import { lessonPath } from "@/lib/courses/paths";
import { absoluteUrl, siteUrl } from "@/lib/seo";

const title = "Deeper Bible courses";
const description = "Study Genesis, the Gospels and the early church through twelve lessons. Read, reflect and return on your own, with a mentor or in a church group.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: absoluteUrl("/courses"), languages: courseAlternates() },
  openGraph: { title, description, url: absoluteUrl("/courses"), type: "website" },
  twitter: { title, description, card: "summary" },
};

const link = "inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const books = { promise: "Genesis", jesus: "Mark & Luke", church: "Acts & letters" };

export default function CoursesPage() {
  return <AppShell>
    <div className="@container mx-auto max-w-6xl [overflow-wrap:anywhere]">
      <header className="mb-5">
        <p className="text-sm font-bold text-[var(--teal)]">3 courses · 12 lessons · 6 languages</p>
        <h1 className="ga-display mt-3 text-4xl leading-[1.05] text-[var(--cream)] @2xl:text-6xl">Deeper Bible courses</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)]">
          What connects a promise under the stars, a meal with Jesus and a church meeting in a home?
          Read a passage closely each week, then try one small practice. You can start anywhere.
        </p>
        <div className="mt-4 border-y border-[var(--border-subtle)] py-1"><CourseLanguages locale="en" /></div>
        <nav className="mt-3 flex flex-wrap gap-x-6 text-sm" aria-label="Ways to study">
          <a className={link} href="#schedule">Plan your weeks</a>
          <Link className={link} href="/mentorship" prefetch={false}>Meet with a mentor</Link>
          <Link className={link} href="/churches/leaders" prefetch={false}>Church leader resources</Link>
          <Link className={link} href="/discipleship" prefetch={false}>Four introductory studies</Link>
          <Link className={link} href="/study-tools" prefetch={false}>Compare passages</Link>
          <Link className={link} href="/family" prefetch={false}>Family Bible time</Link>
        </nav>
      </header>
      <CourseProgress />
      <div className="mt-7 grid gap-5 @4xl:grid-cols-3">
        {courseIds.map((id, index) => {
          const course = courses[id];
          return <section key={id} id={id} className="flex min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <CourseArt course={id} className="block w-full" />
            <div className="flex flex-1 flex-col p-5">
              <p className="text-sm font-bold text-[var(--accent-hover)]">Course {index + 1} · {books[id]}</p>
              <h2 className="ga-display mt-2 text-[1.7rem] leading-tight text-[var(--cream)]">{course.title}</h2>
              <p className="mt-3 mb-4 leading-7 text-[var(--text-secondary)]">{course.intro}</p>
              <ol className="mt-auto divide-y divide-[var(--border-subtle)]">
                {course.lessons.map((lesson, i) => <li key={lesson.passage}>
                  <Link prefetch={false} href={lessonPath(id, i + 1)} className="group flex items-start gap-3 py-3.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--teal-glow)] text-sm font-bold text-[var(--teal)]">{i + 1}</span>
                    <span><span className="block font-semibold leading-6 group-hover:underline">{lesson.title}</span>
                      <span className="mt-1 block text-sm text-[var(--text-secondary)]">{lesson.passage}</span></span>
                  </Link>
                </li>)}
              </ol>
              <a className={link + " mt-2 text-sm"} href={`/courses/${id}/study.txt`} download>
                <span aria-hidden="true">↓</span> Save course as text<span className="sr-only"> · {course.title}</span>
              </a>
            </div>
          </section>;
        })}
      </div>
      <CourseCalendar origin={siteUrl} titles={{ promise: courses.promise.title, jesus: courses.jesus.title, church: courses.church.title }} />
      <section className="mt-7 max-w-3xl">
        <h2 className="ga-display text-2xl text-[var(--cream)]">After the last lesson</h2>
        <p className="mt-2 leading-7 text-[var(--text-secondary)]">Return to a verse a week after you finish each lesson. After that, revisit it about once a month. What have you noticed since your first reading? Bring one question to a friend or mentor.</p>
      </section>
    </div>
  </AppShell>;
}
