import type { Metadata, Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { ResourcePreview } from "@/components/leaders/ResourcePreview";
import { StudyLamp } from "@/components/leaders/StudyLamp";
import { courseIds, courses } from "@/lib/courses/curriculum";
import { leaderPath } from "@/lib/courses/paths";
import { leaderResources, lengths, resourceText, type Audience, type LeaderResources, type ResourceQuery } from "@/lib/leaders/resources";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import styles from "./resources.module.css";

const title = "Church leader resources";
const description = "Prepare a Bible discussion with a timed leader guide, pastoral care notes and a printable participant handout for each of twelve lessons.";
const url = absoluteUrl("/churches/leaders");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { title, description, card: "summary" },
};

const link = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const subheading = "ga-display text-2xl leading-tight text-[var(--cream)]";
const body = "leading-7 text-[var(--text-secondary)]";
type Props = { resource: LeaderResources };

function LessonPicker({ resource }: Props) {
  return (
    <nav id="lessons" aria-labelledby="lessons-title" className="min-w-0 scroll-mt-24 print:hidden">
      <h2 id="lessons-title" className={subheading}>Choose a lesson</h2>
      <div className="mt-3 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
        {courseIds.map(course => (
          <details key={course} className="group/course">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 leading-6 font-semibold hover:text-[var(--cream)] [&::-webkit-details-marker]:hidden">
              <span>
                {courses[course].title}
                {course === resource.course && <span className="block text-xs leading-5 text-[var(--teal)]">Lesson {resource.lesson} selected</span>}
              </span>
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5 shrink-0 text-[var(--accent-hover)] group-open/course:rotate-180">
                <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <ol className="mb-3 space-y-1">
              {courses[course].lessons.map(({ passage, title }, index) => (
                <li key={passage}>
                  <Link prefetch={false} href={(leaderPath(course, index + 1) + "&duration=" + resource.duration + "#resource") as Route}
                    aria-current={resource.course === course && resource.lesson === index + 1 ? "page" : undefined}
                    className="flex min-h-12 items-baseline gap-2 rounded-xl px-3 py-2 text-sm leading-5 hover:bg-white/5 aria-[current=page]:bg-[var(--teal-glow)]">
                    <span className="text-[var(--teal)]">{index + 1}.</span>
                    <span>{title}<span className="block text-xs leading-5 text-[var(--text-secondary)]">{passage}</span></span>
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </nav>
  );
}

function LeaderGuide({ resource }: Props) {
  return (
    <>
      <h3 className="ga-display text-3xl text-[var(--cream)]">Leader guide</h3>
      <p className={body + " mt-2"}><strong className="text-[var(--teal)]">Course goal</strong> · {resource.goal}</p>
      <nav aria-label="Meeting length" className="mt-4 flex flex-wrap items-center gap-2 print:hidden">
        <span className="me-1 text-sm font-medium">Meeting length</span>
        {lengths.map(value => (
          <Link prefetch={false} key={value} href={(leaderPath(resource.course, resource.lesson) + "&duration=" + value + "#resource") as Route}
            aria-current={value === resource.duration ? "page" : undefined}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] px-3 text-sm font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)]">
            {value} min
          </Link>
        ))}
      </nav>
      <h4 className={subheading + " mt-6"}>Prepare</h4>
      <ul className={body + " mt-3 list-disc space-y-2 ps-5 marker:text-[var(--teal)]"}>
        {resource.prepare.map(item => <li key={item} className="ps-1">{item}</li>)}
      </ul>
      <div className="my-6 rounded-r-xl border-s-2 border-[var(--accent)] bg-[var(--accent)]/10 p-4">
        <h4 className="font-bold text-[var(--accent-hover)]">Pastoral care</h4>
        <p className="mt-1 leading-7">{resource.care}</p>
      </div>
      <h4 className={subheading}>Timed discussion <span className="font-sans text-sm font-semibold tracking-normal text-[var(--teal)]">· {resource.duration} minutes</span></h4>
      <ol className="mt-3 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
        {resource.stages.map(stage => (
          <li key={stage.title} className="py-4">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm font-bold text-[var(--teal)] tabular-nums">{stage.start}–{stage.end} min</span>
              <strong className="text-lg">{stage.title}</strong>
            </div>
            <p className={body + " mt-1"}>{stage.cue}</p>
            {stage.prompt && <p className="mt-3 border-s-2 border-[var(--teal)]/45 ps-4 font-serif text-lg leading-7 text-[var(--cream)]">{stage.prompt}</p>}
          </li>
        ))}
      </ol>
      <h4 className={subheading + " mt-6"}>Follow-up</h4>
      <p className={body + " mt-2"}>{resource.followUp}</p>
      <p className="mt-3 font-serif text-lg leading-7 text-[var(--cream)]">{resource.selected.mentor}</p>
      <Link href={resource.mentorship as Route} prefetch={false} className={link + " mt-2 print:hidden"}>Mentor this lesson →</Link>
      <p className="hidden print:block">{resource.mentorshipUrl}</p>
    </>
  );
}

function ParticipantHandout({ resource }: Props) {
  return (
    <>
      <h3 className="ga-display text-3xl text-[var(--cream)]">Participant handout</h3>
      <p className={body + " mt-2"}>Read at your own pace. You can listen, respond or keep your thoughts private.</p>
      {resource.handout.map(section => (
        <div key={section.title} className="mt-5">
          <h4 className="font-bold text-[var(--teal)]">{section.title}</h4>
          <p className="mt-1 leading-7">{section.text}</p>
        </div>
      ))}
      <div className="mt-6 rounded-xl border border-[var(--border-subtle)] p-4">
        <h4 className={subheading}>For quiet reflection</h4>
        <p className={styles.ruled}>A phrase I want to remember</p>
        <p className={styles.ruled}>One question I still have</p>
      </div>
    </>
  );
}

function LessonResource({ resource }: Props) {
  const { selected, passage } = resource;
  const document = (audience: Audience) => ({
    file: resource.filenames[audience],
    href: "data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + resourceText(resource, audience)),
    content: audience === "leader" ? <LeaderGuide resource={resource} /> : <ParticipantHandout resource={resource} />,
  });
  return (
    <section id="resource" tabIndex={-1} aria-labelledby="lesson-title" className="min-w-0 scroll-mt-24 rounded-sm">
      <p className="text-sm font-semibold leading-6 text-[var(--teal)]">{resource.courseTitle} · Lesson {resource.lesson}</p>
      <h2 id="lesson-title" className="ga-display mt-2 text-3xl leading-tight text-[var(--cream)] @lg:text-4xl">{selected.title}</h2>
      <div className="mt-1 flex flex-wrap gap-x-5 print:hidden">
        <a className={link} href="#reading">Read {selected.passage} ↓</a>
        <Link prefetch={false} className={link} href={resource.study as Route}>Full lesson →</Link>
      </div>
      <p className="hidden print:block">{selected.passage} · {resource.studyUrl}</p>
      <p className={body + " mt-2"}>{selected.context}</p>
      <ResourcePreview key={resource.path} leader={document("leader")} participant={document("participant")} />
      <section id="reading" tabIndex={-1} className="ga-surface mt-7 scroll-mt-24 rounded-2xl p-4 @lg:p-6">
        <h3 className={subheading}>{selected.passage}</h3>
        <p className="mt-1 text-sm font-semibold text-[var(--teal)]">World English Bible</p>
        <div className="mt-4 space-y-3 font-serif text-lg leading-8 text-[var(--cream)]">
          {passage.map(verse => (
            <p key={verse.number}><sup className="me-1.5 font-sans text-xs font-bold text-[var(--accent-hover)]">{verse.number}</sup>{verse.text}</p>
          ))}
        </div>
      </section>
      <div className="mt-4 flex flex-wrap justify-between gap-x-4 print:hidden">
        <a className={link} href="#resource">↑ Back to resources</a>
        <a className={link} href="#lessons">Choose another lesson →</a>
      </div>
    </section>
  );
}

export default async function LeadersPage({ searchParams }: { searchParams: Promise<ResourceQuery> }) {
  const resource = leaderResources(await searchParams, siteUrl);
  return (
    <AppShell pageHeader={{ eyebrow: "Churches", title, description: "Prepare to lead a Bible study." }}>
      <article className={styles.desk + " @container mx-auto max-w-6xl [overflow-wrap:anywhere]"}>
        <nav className="mb-4 flex flex-wrap justify-between gap-x-5 print:hidden" aria-label="Related resources">
          <Link className={link} href="/churches">← Church partnerships</Link>
          <Link className={link} href="/churches/leadership" prefetch={false}>Develop as a leader</Link>
          <Link className={link} href={{ pathname: "/courses" }}>Deeper Bible courses →</Link>
        </nav>
        <header className="mb-6 flex items-center justify-between gap-5 border-b border-[var(--border-subtle)] pb-6">
          <div className="min-w-0">
            <h1 className="ga-display text-[clamp(2.15rem,6.3cqw,3.8rem)] leading-[1.08] text-[var(--cream)]">{title}</h1>
            <p className={body + " mt-3 max-w-2xl print:hidden"}>Choose a lesson, set aside 30, 45 or 60 minutes and print a handout for each person. All twelve studies include the full Bible passage.</p>
          </div>
          <div className="hidden w-1/4 max-w-52 shrink-0 @lg:block print:hidden"><StudyLamp /></div>
        </header>
        {resource.invalid && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)] print:hidden">We replaced an unavailable choice. Check the lesson and meeting length below.</p>}
        <div className="grid items-start gap-7 @4xl:grid-cols-[minmax(14rem,1fr)_2.35fr] @5xl:gap-12">
          <LessonPicker resource={resource} />
          <LessonResource resource={resource} />
        </div>
      </article>
    </AppShell>
  );
}
