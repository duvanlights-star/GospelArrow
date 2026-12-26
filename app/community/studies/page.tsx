import type { Metadata } from "next";
import Link from "next/link";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { MyStudyGroups, StudyRoom } from "@/components/community/GroupRoom";
import { StudyProgress } from "@/components/community/StudyProgress";
import { AppShell } from "@/components/layout/AppShell";
import { PracticePreferences } from "@/components/learn/PracticeControls";
import { ReadingCheck, ReadingCompletion, ReadingStatus } from "@/components/learn/ReadingControls";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { PassageLink } from "@/components/learn/ReferenceList";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { studies, studyHref, studyPath, studySelection, type StudyGroup } from "@/lib/community/studies";
import { readingPlans } from "@/lib/learn/devotions";
import { getPassage } from "@/lib/learn/readings";
import { planHref } from "@/lib/learn/reading-schedule";
import { scriptureHref } from "@/lib/learn/scripture";

type Props = { searchParams: Promise<{ group?: string | string[]; session?: string | string[] }> };
type Selection = NonNullable<ReturnType<typeof studySelection>>;
const catalogue = { pathname: "/community/studies" } as const;
const plan = readingPlans.find(item => item.slug === "follow-jesus")!;
const art = { mark: "peter", psalms: "david", letters: "priscilla" };
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const heading = "ga-display text-[2rem] leading-[1.12] text-balance text-[var(--cream)] @lg:text-[2.75rem] @5xl:text-5xl";
const eyebrow = "text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase";
const copy = "ga-reading-copy mt-2 leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8";

function pageTitle(selected: Selection | null) {
  return selected ? `${selected.group.title} · Session ${selected.number}` : "Bible study groups";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { group, session } = await searchParams;
  const selected = studySelection(group, session);
  return {
    title: pageTitle(selected),
    description: selected?.group.description ?? "Read Mark, the Psalms or New Testament letters in three guided sessions, on your own or with a Bible study group.",
    robots: !selected && (group !== undefined || session !== undefined) ? { index: false } : undefined,
  };
}

function StudyCatalogue({ invalid }: { invalid: boolean }) {
  return (
    <section>
      {invalid && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)]">That session is unavailable. Choose a study below.</p>}
      <h1 className={heading}>Bible study groups</h1>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
        Each study includes three short sessions with the Bible passage, questions and a prayer. Read at your own pace. If you’d like to talk it over, sign in and join the group.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)]">
        <Link href="/discipleship" className="inline-flex min-h-11 items-center underline underline-offset-4">Study in six languages</Link>
        <Link href="/churches" className="inline-flex min-h-11 items-center underline underline-offset-4">Prepare a joint church study</Link>
      </div>
      <MyStudyGroups />
      <ReadingStatus announce errorsOnly />
      <div className="mt-7 grid gap-5 @3xl:grid-cols-3">
        {studies.map(group => (
          <article key={group.slug} className="ga-surface flex min-w-0 flex-col overflow-hidden rounded-2xl">
            <div className="relative aspect-[2/1] overflow-hidden bg-[var(--bg-tertiary)]">
              <StoryArtwork slug={art[group.slug]} />
            </div>
            <div className="flex flex-1 flex-col p-5 @3xl:px-4 @4xl:p-5">
              <h2 className="ga-display text-2xl leading-tight text-balance text-[var(--cream)] @5xl:text-3xl">{group.title}</h2>
              <p className="mt-3 mb-5 text-sm leading-6 text-[var(--text-secondary)]">{group.description}</p>
              <StudyProgress path={studyPath(group)} catalogue />
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
        Mark a session complete to pick up the first unfinished one later. Your progress stays out of the group chat.
      </p>
    </section>
  );
}

function SessionIndex({ group, number }: { group: StudyGroup; number: number }) {
  const path = studyPath(group);
  return (
    <nav aria-label="Study sessions" className="ga-surface min-w-0 rounded-2xl p-4 @4xl:sticky @4xl:top-24 @4xl:col-start-2 @4xl:row-start-1 @4xl:p-5">
      <StudyProgress path={path} />
      <ol className="mt-3 grid grid-cols-3 gap-1 @4xl:grid-cols-1">
        {group.sessions.map((session, index) => (
          <li key={session.devotion}>
            <Link href={{ ...studyHref(group.slug, index + 1), hash: "study-session" }} prefetch={false}
              aria-current={number === index + 1 ? "step" : undefined}
              className="flex min-h-11 items-center justify-center gap-1 rounded-lg border border-transparent text-xs font-semibold text-[var(--text-secondary)] hover:bg-white/5 aria-[current=step]:border-[var(--accent)]/50 aria-[current=step]:bg-[var(--accent-glow)] aria-[current=step]:text-[var(--accent-hover)] @sm:gap-2 @sm:text-sm @4xl:justify-start @4xl:p-2">
              <span><span className="@4xl:sr-only">Session </span>{index + 1}</span>
              <span className="sr-only @4xl:not-sr-only">{session.title}</span>
              <ReadingCheck id={path.ids[index]} />
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function StudyPassage({ passage }: { passage: string }) {
  const verses = getPassage(passage);
  if (!verses) return <PassageLink reference={passage} />;
  return (
    <section className="mt-5 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] px-5 pt-5 pb-2 @lg:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-bold text-[var(--cream)]">{passage}</h3>
        <span className="text-xs font-medium text-[var(--text-secondary)]">World English Bible</span>
      </div>
      <blockquote cite={scriptureHref(passage)} className="my-3 space-y-3 font-serif text-lg leading-8 text-[#f6f1e4] @lg:text-xl">
        {verses.map(verse => (
          <p key={verse.number} className="ga-reading-copy">
            <sup className="mr-1.5 font-sans text-xs font-bold text-[var(--accent-hover)]">{verse.number}</sup>{verse.text}
          </p>
        ))}
      </blockquote>
      <PassageLink reference={passage} />
    </section>
  );
}

function SessionReader({ group, number, current }: Selection) {
  const day = plan.days.findIndex(item => item.slug === current.devotion) + 1;
  const { passage } = plan.days[day - 1];
  const id = studyPath(group).ids[number - 1];
  return (
    <section>
      <h1 className={heading}>{group.title}</h1>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <a href="#study-room" className={link}>Go to group chat ↓</a>
        <CopyInvitation path={`/community/studies?group=${group.slug}&session=${number}`} label="Copy session link" />
      </div>
      <div className="mt-4 grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_18rem] @5xl:gap-10">
        <SessionIndex group={group} number={number} />
        <article key={id} className="min-w-0 @4xl:col-start-1 @4xl:row-start-1">
          <p className={eyebrow}>Session {number} of {group.sessions.length}</p>
          <h2 id="study-session" tabIndex={-1} className="ga-display mt-2 scroll-mt-12 text-3xl text-[var(--cream)] md:scroll-mt-32 @lg:text-4xl">{current.title}</h2>
          <p className={copy}>{current.observe}</p>
          <StudyPassage passage={passage} />
          <h3 className="mt-6 text-lg font-bold">A closer look</h3>
          <p className={copy}>{current.reflection}</p>
          <section className="mt-6 rounded-2xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.065] p-5">
            <h3 className="text-xs font-bold tracking-[0.13em] text-[var(--teal)] uppercase">A question to discuss</h3>
            <p className="ga-reading-copy mt-2 font-serif text-xl leading-8 text-[var(--cream)]">{current.question}</p>
          </section>
          <h3 className="mt-6 text-lg font-bold">Try it this week</h3>
          <p className={copy}>{current.practice}</p>
          <h3 className={`${eyebrow} mt-6`}>A prayer</h3>
          <p className="ga-reading-copy mt-2 font-serif text-xl leading-8 text-[var(--cream)]">{current.prayer}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
            <ReadingCompletion id={id} />
            <Link className={link} href={planHref(plan, day)}>Read the related devotional →</Link>
          </div>
          <nav aria-label="Previous and next sessions" className="mt-5 flex flex-wrap items-center justify-between gap-x-5 border-t border-white/10 pt-3">
            <Link className={link} href="/today">My Day with God</Link>
            <Link className={link} href="/learn/journey">My journey</Link>
            {number > 1 && <Link className={link} rel="prev" href={{ ...studyHref(group.slug, number - 1), hash: "study-session" }}>← Previous session</Link>}
            {number < group.sessions.length ? (
              <Link className={`${link} ml-auto`} rel="next" href={{ ...studyHref(group.slug, number + 1), hash: "study-session" }}>Next session →</Link>
            ) : (
              <Link className={link} href={catalogue}>All Bible studies →</Link>
            )}
          </nav>
        </article>
      </div>
      <div id="study-room" tabIndex={-1} className="scroll-mt-24">
        <StudyRoom key={group.slug} group={group.slug} title={group.title} prompt={current.question} session={number} />
      </div>
    </section>
  );
}

export default async function StudiesPage({ searchParams }: Props) {
  const { group, session } = await searchParams;
  const selected = studySelection(group, session);
  return (
    <AppShell pageHeader={{ eyebrow: "Community", title: "Bible study groups", description: "Explore Scripture at your own pace or with a group." }}>
      <ReadingTitle title={pageTitle(selected)} />
      <div className="@container mx-auto max-w-5xl [overflow-wrap:anywhere]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
          {selected ? <Link href={catalogue} className={link}>← All Bible studies</Link> : <Link href="/community" className={link}>← Community</Link>}
          {selected ? <PracticePreferences /> : <Link href="/learn?section=library" className={link}>My library →</Link>}
        </div>
        {selected ? <SessionReader {...selected} /> : <StudyCatalogue invalid={group !== undefined || session !== undefined} />}
      </div>
    </AppShell>
  );
}
