import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { CourseArt } from "@/components/courses/CourseArt";
import { MentorStart } from "@/components/courses/MentorStart";
import { Conversation } from "@/components/home/HomeIllustrations";
import { courseIds, courses } from "@/lib/courses/curriculum";
import { courseSelection, lessonPath, leaderPath, mentorPath, type CourseQuery } from "@/lib/courses/paths";
import { agreements, mentoringPlan } from "@/lib/courses/mentorship";
import { absoluteUrl } from "@/lib/seo";

const title = "Christian mentorship";
const description = "Prepare four Bible conversations with a trusted adult. Ask good questions, listen, pray if you both wish and agree on a next step.";
const url = absoluteUrl("/mentorship");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "website" },
  twitter: { title, description, card: "summary" },
};

const link = "inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const heading = "ga-display text-2xl text-[var(--cream)]";

export default async function MentorshipPage({ searchParams }: { searchParams: Promise<CourseQuery> }) {
  const { course, lesson, invalid } = courseSelection(await searchParams);
  const { selected, series, invitation, text } = mentoringPlan(course, lesson);
  const volume = courses[course];

  return <AppShell>
    <article className="@container mx-auto max-w-5xl [overflow-wrap:anywhere]">
      <nav className="flex flex-wrap justify-between gap-x-5 text-sm" aria-label="Study resources">
        <Link href="/courses" className={link} prefetch={false}>← Deeper Bible courses</Link>
        <Link href="/churches/leaders" className={link} prefetch={false}>Church leader resources</Link>
      </nav>
      <header className="mt-5 flex items-center justify-between gap-5">
        <div>
          <p className="text-sm font-bold text-[var(--teal)]">Four conversations · 30 minutes each</p>
          <h1 className="ga-display mt-3 text-4xl leading-[1.05] text-[var(--cream)] @xl:text-6xl">Christian mentorship</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
            Read Scripture with a trusted adult you already know. Try one conversation and decide together whether to continue.
          </p>
        </div>
        <div className="hidden shrink-0 text-[var(--accent-hover)] @2xl:block"><Conversation /></div>
      </header>
      <div className="mt-6 rounded-xl border-s-4 border-[var(--teal)] bg-[var(--teal-glow)] px-5 py-4 text-sm leading-6">
        This guide is for adults. GospelArrow doesn’t match or vet mentors. For young people, use a church’s supervised youth programme and safeguarding procedures.
      </div>
      <details className="my-4 rounded-xl border border-[var(--border-subtle)] px-5">
        <summary className="cursor-pointer py-4 font-bold text-[var(--cream)] hover:underline">Before meeting · boundaries and consent</summary>
        <ul className="mb-4 list-disc space-y-3 ps-5 leading-7 text-[var(--text-secondary)]">
          {agreements.map(line => <li key={line}>{line}</li>)}
        </ul>
        <p className="pb-5 leading-7">If you feel pressured, you can step away and speak with a trusted person outside the arrangement. <Link className={link} href="/community-guidelines">Community guidelines</Link></p>
      </details>
      <section id="choose" className="mt-7 scroll-mt-24">
        <h2 className={heading}>Choose a course</h2>
        {invalid && <p role="status" className="mt-2 text-[var(--accent-hover)]">One selection was unavailable. Check the course and meeting below.</p>}
        <div className="mt-4 grid gap-3 @2xl:grid-cols-3">
          {courseIds.map(id => <Link key={id} href={`${mentorPath(id, 1)}#choose`} prefetch={false}
            aria-current={course === id ? "true" : undefined}
            className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] p-3 text-sm font-bold hover:border-current aria-[current=true]:border-[var(--accent-hover)] aria-[current=true]:bg-[var(--accent-glow)] aria-[current=true]:text-[var(--accent-hover)]">
            <CourseArt course={id} className="w-20 shrink-0 rounded-lg" />{courses[id].title}
          </Link>)}
        </div>
        <nav className="mt-4 flex flex-wrap gap-x-5" aria-label="Select a mentoring meeting">
          {series.map((item, i) => <Link key={item.path} href={`${item.path}#meeting`} prefetch={false} aria-current={lesson === i + 1 ? "page" : undefined}
            className="inline-flex min-h-11 items-center font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline aria-[current=page]:text-[var(--teal)] aria-[current=page]:underline">Meeting {i + 1}</Link>)}
        </nav>
      </section>
      <div id="meeting" className="mt-4 grid scroll-mt-24 items-start gap-6 @4xl:grid-cols-[1.25fr_1fr] @5xl:gap-9">
        <section>
          <p className="text-sm font-semibold text-[var(--teal)]">{volume.title} · Meeting {lesson}</p>
          <h2 className="ga-display mt-2 text-3xl text-[var(--cream)]">{selected.title}</h2>
          <Link className={link + " mt-2"} href={lessonPath(course, lesson)} prefetch={false}>{selected.study.title} · {selected.study.passage}</Link>
          <ol className="my-5 space-y-5 border-s border-[var(--teal)]/45 ps-5">
            {selected.steps.map(step => <li key={step.time}>
              <p className="text-sm font-bold text-[var(--accent-hover)]">{step.time}</p>
              <h3 className="mt-1 text-lg font-bold">{step.title}</h3>
              <p className="mt-1 leading-7 text-[var(--text-secondary)]">{step.text}</p>
            </li>)}
          </ol>
          <h3 className="text-lg font-bold text-[var(--cream)]">Close together</h3>
          <p className="mt-2 leading-7 text-[var(--text-secondary)]">{selected.close}</p>
          <details className="mt-2"><summary className="min-h-11 cursor-pointer py-3 font-semibold text-[var(--teal)]">A prayer, if you both wish</summary>
            <p className="leading-7">{selected.study.prayer}</p>
          </details>
        </section>
        <MentorStart invitation={invitation} />
      </div>
      <div className="mt-7 flex flex-wrap gap-x-6 border-t border-[var(--border-subtle)] pt-4 text-sm">
        <a className={link} href={"data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + text)}
          download={`GospelArrow-mentoring-${course}.txt`}>Download all four conversations</a>
        <Link className={link} href={leaderPath(course, lesson)} prefetch={false}>Leader guide for this reading</Link>
        {lesson < series.length && <Link className={link} href={`${mentorPath(course, lesson + 1)}#meeting`} prefetch={false}>Next meeting →</Link>}
      </div>
    </article>
  </AppShell>;
}
