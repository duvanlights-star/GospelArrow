import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { PracticePreferences } from "@/components/learn/PracticeControls";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { WeekLandscape } from "@/components/learn/WeekLandscape";
import { WeekProgress, GuideIndex } from "@/components/learn/WeekProgress";
import { FaithInAction } from "@/components/learning/FaithInAction";
import { WeeklyGuide } from "@/components/learn/WeeklyGuide";
import { WeeklyReminder } from "@/components/learn/WeeklyReminder";
import { siteUrl } from "@/lib/seo";
import { weekLinks } from "@/lib/learn/week-links";
import { weekSelection } from "@/lib/learn/weeks";
import { isReviewStart, weeklyReflectionPath } from "@/lib/learning/review";

type Props = { searchParams: Promise<{ guide?: string | string[]; start?: string | string[] }> };
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] hover:underline underline-offset-4";
const today = cache(() => new Date());
const select = cache((guide?: string | string[]) => weekSelection(guide, today()));
const format = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { guide } = await searchParams;
  const { week, invalid, path } = select(guide);
  return {
    title: week.title + " · Weekly guide",
    description: week.intro,
    alternates: { canonical: guide && !invalid ? path : "/learn/week" },
    robots: invalid ? { index: false } : undefined,
  };
}

export default async function WeeklyPage({ searchParams }: Props) {
  const query = await searchParams;
  const { week, path, start: currentStart, invalid } = select(query.guide);
  const requestedStart = query.start;
  const pinned = query.guide === week.slug && isReviewStart("week", week.slug, requestedStart, today());
  const start = pinned ? requestedStart : currentStart;
  const current = !!start && start === currentStart;
  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "Weekly guide" }}>
      <ReadingTitle title={week.title + " · Weekly guide"} />
      <div className="@container mx-auto max-w-[66rem]">
        <nav aria-label="Weekly guide options" className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <div className="flex flex-wrap gap-x-5">
            <Link href="/learn" className={link}>← Learn</Link>
            {!current && <Link prefetch={false} href="/learn/week" className={link}>This week</Link>}
            <a href="#guides" className={link}>All 12 guides ↓</a>
          </div>
          <PracticePreferences />
        </nav>
        {invalid && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)]">That guide is unavailable. Here’s this week’s reading.</p>}
        {!invalid && query.start !== undefined && !pinned && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)]">That date doesn’t match this guide. Showing {current ? "the current week" : "the undated guide"}.</p>}
        <header className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#20382f] via-[#223e33] to-[#486f58] px-5 pt-6 pb-5 @lg:p-7 @4xl:p-9">
          <div aria-hidden="true" className="absolute right-0 bottom-0 -z-10 hidden h-full w-[40%] @2xl:block"><WeekLandscape /></div>
          <div className="@2xl:w-[62%]">
            <p className="text-xs font-bold tracking-widest text-[#ffdb81] uppercase">Weekly guide
              {start && <time className="mt-1 block @xl:mt-0 @xl:inline" dateTime={start}><span aria-hidden="true" className="hidden @xl:inline"> · </span>Week of {format.format(new Date(start))}</time>}
            </p>
            <h1 className="ga-display mt-3 text-4xl leading-[1.08] text-balance text-[#fffaf0] @lg:text-[2.7rem] @5xl:text-5xl">{week.title}</h1>
            <p className="mt-3 text-sm leading-6 text-[#dfebe0] @lg:text-base">Read a passage, pause to pray and try one act of love.</p>
          </div>
          <div aria-hidden="true" className="-mx-5 -mt-2 -mb-5 h-24 @lg:-mx-7 @lg:-mb-7 @2xl:hidden"><WeekLandscape /></div>
        </header>
        <div className="my-5 flex flex-wrap items-start justify-between gap-3">
          <WeekProgress slug={week.slug} />
          <CopyInvitation path={path} label="Copy guide link" />
        </div>
        <div id="guide-text" tabIndex={-1} className="scroll-mt-24">
          <WeeklyGuide week={week} />
          <FaithInAction reading={week.devotion} />
        </div>
        <div className="my-6 grid items-start gap-4 @4xl:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0">
            <WeeklyReminder origin={siteUrl} />
            <Link href={weeklyReflectionPath(week.slug, start)} className={link + " mt-2"} prefetch={false}>
              {current ? "Reflect on this week" : start ? "Reflect on that week" : "Reflect on this guide"} →
            </Link>
          </div>
          <Link className="group flex min-h-20 items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-glow)] px-5 py-3 hover:border-[var(--accent)]" href="/community/encourage" prefetch={false}>
            <span><strong className="block text-[var(--cream)]">Encourage someone</strong>
              <span className="text-sm text-[var(--text-secondary)]">Respond to a gift or testimony.</span>
            </span>
            <span aria-hidden="true" className="text-xl text-[var(--accent-hover)]">→</span>
          </Link>
        </div>
        <section id="guides" aria-labelledby="guides-heading" className="mt-9 scroll-mt-24">
          <h2 id="guides-heading" className="ga-display text-3xl text-[var(--cream)]">All weekly guides</h2>
          <p className="mt-2 mb-5 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
            A different guide comes around each Monday at midnight UTC. You can start any guide today. Your progress stays with it through each 12-week cycle.
          </p>
          <GuideIndex guides={weekLinks} selected={week.slug} current={select().week.slug} />
        </section>
      </div>
    </AppShell>
  );
}
