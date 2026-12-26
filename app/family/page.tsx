import type { Metadata } from "next";
import Link from "next/link";
import { FamilyArt } from "@/components/family/FamilyArt";
import { PrintWeek } from "@/components/family/PrintWeek";
import { AppShell } from "@/components/layout/AppShell";
import { familySession, groupNames, groups, privacy, rhythm, sessions, type FamilyQuery } from "@/lib/family/plan";
import { absoluteUrl } from "@/lib/seo";
import { comparisonFor } from "@/lib/study/pairs";
import styles from "./family.module.css";

type Props = { searchParams: Promise<FamilyQuery> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { week, session, group } = familySession(await searchParams);
  const title = "Family Bible time · Week " + week + " · " + groupNames[group];
  const description = session.title + ". Read the Bible together at home with a short activity, questions for different ages and an optional prayer.";
  const url = absoluteUrl("/family");
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url },
    twitter: { card: "summary", title, description },
  };
}

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] hover:underline underline-offset-4";
const text = "ga-reading-copy leading-7 text-[var(--text-secondary)]";
const heading = "ga-display text-2xl leading-tight text-[var(--cream)]";
const minutes = "font-sans text-sm font-semibold tracking-normal text-[var(--teal)]";

export default async function FamilyPage({ searchParams }: Props) {
  const { week, group, invalid, session, passage, verses, questions, coursePath } = familySession(await searchParams);
  const index = week - 1;
  return (
    <AppShell pageHeader={{ eyebrow: "At home", title: "Family Bible time", description: "Four adult-led sessions" }}>
      <article className={styles.plan + " @container mx-auto max-w-5xl [overflow-wrap:anywhere]"}>
        <header className="flex items-center justify-between gap-5">
          <div className="min-w-0 max-w-[42rem]">
            <p className="mb-2 text-sm font-semibold text-[var(--teal)]">Four weeks at home · About 10 minutes each</p>
            <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @2xl:text-5xl">Family Bible time</h1>
            <p className={text + " mt-3"}>{rhythm}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{privacy}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 print:hidden">
              <PrintWeek />
              <a className={link} href="/family/plan.txt" download>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                  <path d="M10 2v10m-4-4 4 4 4-4M3 13v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" />
                </svg>
                Save all four weeks <span className="sr-only">as a text file</span>
              </a>
            </div>
          </div>
          <div className="hidden w-[32%] max-w-xs shrink-0 @2xl:block print:hidden"><FamilyArt /></div>
        </header>

        {invalid && <p role="status" className="mt-5 text-sm text-[var(--accent-hover)] print:hidden">Part of this link was unavailable. Choose a week and a question group below.</p>}
        <nav aria-label="Choose a week" className="mt-6 grid grid-cols-2 gap-2 @2xl:grid-cols-4 print:hidden">
          {sessions.map(({ title }, i) => (
            <Link key={title} prefetch={false} scroll={false} href={{ pathname: "/family", query: { week: i + 1, group } }}
              aria-current={index === i ? "page" : undefined}
              className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.025] px-3 py-3 text-sm text-[var(--text-secondary)] hover:border-[var(--accent)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)] @2xl:px-4">
              <span className="block text-xs font-bold tracking-wider uppercase">Week {i + 1}{index === i && <span aria-hidden="true"> ✓</span>}</span>
              <span className="mt-1 block font-semibold">{title}</span>
            </Link>
          ))}
        </nav>
        <nav aria-label="Choose questions" className="mt-3 flex flex-wrap items-center gap-2 print:hidden">
          <span className="me-1 text-sm text-[var(--text-secondary)]">Questions for</span>
          {groups.map(value => (
            <Link key={value} prefetch={false} scroll={false} href={{ pathname: "/family", query: { week, group: value } }}
              aria-current={group === value ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-3 py-2 text-sm font-semibold hover:border-[var(--teal)] aria-[current=page]:border-[var(--teal)] aria-[current=page]:bg-[var(--teal-glow)] aria-[current=page]:text-[var(--teal)]">
              {groupNames[value]}{group === value && <span aria-hidden="true" className="ms-2">✓</span>}
            </Link>
          ))}
          <a className={link + " @4xl:hidden"} href="#family-questions">Go to questions <span aria-hidden="true">↓</span></a>
        </nav>

        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="text-sm font-bold text-[var(--accent-hover)]">Week {week} · {groupNames[group]}</p>
          <h2 className="ga-display mt-1 text-3xl leading-tight text-[var(--cream)] @2xl:text-4xl">{session.title}</h2>
          <p className="mt-3 max-w-[55rem] text-sm leading-6 text-[var(--text-secondary)]">
            <strong className="text-[var(--cream)]">For the adult</strong> · {session.adult}
          </p>
        </div>
        <div className="mt-5 grid items-start gap-6 @4xl:grid-cols-[1.08fr_1fr] @4xl:gap-8">
          <section aria-labelledby="family-reading" className="ga-light-panel min-w-0 rounded-2xl p-5 @lg:p-7">
            <h3 id="family-reading" className="ga-display text-2xl leading-tight">
              Read together <span className="font-sans text-sm font-semibold tracking-normal text-[#46593f]">· 3 min</span>
            </h3>
            <p className="ga-reading-copy mt-3 leading-7">{session.context}</p>
            <p className="mt-5 border-t border-[#334a36]/25 pt-4 text-sm font-medium"><strong>{passage}</strong> · World English Bible</p>
            <blockquote className="ga-reading-copy mt-3 font-serif text-lg leading-8 @lg:text-xl @lg:leading-9">
              {verses.map(verse => <span key={verse.number}><sup className="font-sans text-xs font-bold text-[#425b40]">{verse.number}</sup> {verse.text} </span>)}
            </blockquote>
          </section>
          <div className="min-w-0 space-y-6">
            <section id="family-questions" tabIndex={-1} className="scroll-mt-24 rounded-sm">
              <h3 className={heading}>Talk together <span className={minutes}>· 2 min</span></h3>
              <ol className="mt-3 list-decimal space-y-3 ps-5 marker:font-bold marker:text-[var(--teal)]">
                {questions.map(question => <li key={question} className="ga-reading-copy ps-1 font-serif text-xl leading-8">{question}</li>)}
              </ol>
            </section>
            <section className="border-t border-white/10 pt-5">
              <h3 className={heading}>Try it together <span className={minutes}>· 4 min</span></h3>
              <p className={text + " mt-3"}>{session.activity}</p>
            </section>
            <section className="rounded-2xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.06] p-5">
              <h3 className={heading}>Pray if you wish <span className={minutes}>· 1 min</span></h3>
              <p className="ga-reading-copy mt-3 font-serif text-xl leading-8 text-[var(--cream)]">{session.prayer}</p>
            </section>
            <section>
              <h3 className="font-bold text-[var(--teal)]">Later this week</h3>
              <p className={text + " mt-1"}>{session.later}</p>
            </section>
          </div>
        </div>
        <nav aria-label="More for adults" className="mt-7 flex flex-wrap items-center gap-x-6 border-t border-white/10 pt-3 print:hidden">
          <span className="text-sm font-bold">For adults</span>
          <Link href={coursePath} prefetch={false} className={link}>Study {passage} in depth</Link>
          <Link href={comparisonFor(passage)} prefetch={false} className={link}>Compare with a related passage</Link>
          <Link href={{ pathname: "/churches/leadership" }} prefetch={false} className={link}>Church leadership</Link>
        </nav>
      </article>
    </AppShell>
  );
}
