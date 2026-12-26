import type { Metadata } from "next";
import Link from "next/link";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { AppShell } from "@/components/layout/AppShell";
import { JourneyLink, JourneyStageActions, JourneyStageIndex } from "@/components/learn/JourneyLibrary";
import { PracticePreferences } from "@/components/learn/PracticeControls";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { ReadingDiscussion } from "@/components/learn/ReadingDiscussion";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { FeaturedScripture } from "@/components/learn/Scripture";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { prayerSchedule } from "@/lib/community/events";
import { readingPlans } from "@/lib/learn/devotions";
import { journeyCatalogue, journeyPath, journeys, type Journey } from "@/lib/learn/journeys";
import { selectedStep } from "@/lib/learn/practice-progress";
import { planHref } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";

type Query = { journey?: string | string[]; stage?: string | string[] };
type Props = { searchParams: Promise<Query> };
const title = "Spiritual growth journeys";
const description = "Explore peace, gratitude and hospitality through five Bible readings at your own pace.";
const plan = readingPlans.find(item => item.slug === "follow-jesus")!;
const artwork = { peace: "david", gratitude: "ruth", neighbours: "lydia" };
const heading = "ga-display text-[2rem] leading-[1.12] text-balance text-[var(--cream)] @lg:text-[2.75rem] @5xl:text-5xl";
const eyebrow = "text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase";
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";

function selection(query: Query) {
  const journey = journeys.find(item => item.slug === query.journey);
  const stage = journey && selectedStep(query.stage, journey.stages.length);
  if (!journey || !stage) {
    const invalid = query.journey !== undefined || query.stage !== undefined;
    return { title, description, invalid };
  }
  return { journey, stage, title: `${journey.title} · Stage ${stage}`, description: journey.description };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = selection(await searchParams);
  return { title: page.title, description: page.description, robots: page.invalid ? { index: false } : undefined };
}

function JourneyCatalogue({ invalid }: { invalid: boolean }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4">
        <Link className={link} href="/learn">← Back to Learn</Link>
        <Link className={link} href="/learn/journey">My discipleship journey</Link>
        <Link className={link} href="/learn?section=library">My library →</Link>
      </div>
      {invalid && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)]">That journey or stage is unavailable. Choose a journey below.</p>}
      <h1 className={heading}>{title}</h1>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
        Walk through five Bible readings at your own pace. Each stage offers a reflection, a prayer and a small practice. Choose what helps and skip anything you prefer to leave for later.
      </p>
      <ReadingStatus announce errorsOnly />
      <div className="mt-7 grid gap-5 @3xl:grid-cols-3">
        {journeys.map(journey => (
          <article key={journey.slug} className="ga-surface flex min-w-0 flex-col overflow-hidden rounded-2xl">
            <div className="relative aspect-[2/1] overflow-hidden bg-[var(--bg-tertiary)]">
              <StoryArtwork slug={artwork[journey.slug]} />
            </div>
            <div className="flex flex-1 flex-col p-5 @3xl:px-4 @4xl:p-5">
              <p className="text-xs font-semibold text-[var(--teal)]">Begin with {plan.days.find(day => day.slug === journey.stages[0].devotion)!.passage}</p>
              <h2 className="ga-display mt-2 text-2xl leading-tight text-balance text-[var(--cream)] @5xl:text-3xl">{journey.title}</h2>
              <p className="mt-3 mb-6 text-sm leading-6 text-[var(--text-secondary)]">{journey.description}</p>
              <JourneyLink path={journeyPath(journey)} />
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
        Mark a stage complete to return to the first unfinished one from My library. Your progress is separate from the reading plans and never posted to a group.
      </p>
    </section>
  );
}

function JourneyReader({ journey, stage }: { journey: Journey; stage: number }) {
  const path = journeyPath(journey);
  const current = journey.stages[stage - 1];
  const groupTitle = prayerSchedule.find(item => item.group === journey.slug)!.title;
  const day = plan.days.findIndex(item => item.slug === current.devotion) + 1;
  const devotion = plan.days[day - 1];
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4">
        <Link href={journeyCatalogue} className={link}>← All journeys</Link>
        <PracticePreferences />
      </div>
      <h1 className={heading}>{journey.title}</h1>
      <div className="mt-6 grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_18rem] @5xl:gap-10">
        <JourneyStageIndex path={path} stage={stage} titles={journey.stages.map(item => item.title)} />
        <article key={path.ids[stage - 1]} className="min-w-0 @4xl:col-start-1 @4xl:row-start-1">
          <p className={eyebrow}>Stage {stage} of {journey.stages.length}</p>
          <h2 id="journey-stage" tabIndex={-1} className="ga-display mt-2 mb-5 scroll-mt-12 text-3xl text-[var(--cream)] md:scroll-mt-32 @lg:text-4xl">{current.title}</h2>
          <FeaturedScripture reference={devotion.passage} excerpt={devotionVerse(devotion)} />
          <p className="ga-reading-copy mt-5 leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8">{current.reflection}</p>
          <section className="mt-6 rounded-2xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.065] p-5">
            <h3 className="text-xs font-bold tracking-[0.13em] text-[var(--teal)] uppercase">A practice to try</h3>
            <p className="ga-reading-copy mt-2 leading-7">{current.practice}</p>
          </section>
          <h3 className={`${eyebrow} mt-6`}>A prayer</h3>
          <p className="ga-reading-copy mt-2 font-serif text-xl leading-8 text-[var(--cream)]">{current.prayer}</p>
          <JourneyStageActions path={path} stage={stage} closing={journey.closing} />
          <Link className={link} href="/learn/journey#guided-journeys">My discipleship journey →</Link>
          <ReadingDiscussion id={`devotion:${devotion.slug}`} />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href={planHref(plan, day)} className={link}>Read the full devotional</Link>
            <Link href={{ pathname: "/community/groups", query: { group: journey.slug } }} className={link}>Prayer group · {groupTitle} →</Link>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-5">
            <CopyInvitation path={`/learn/journeys?journey=${journey.slug}`} label="Copy journey link" />
            <p className="text-xs leading-5 text-[var(--text-secondary)]">The link opens stage 1 without sharing your progress.</p>
          </div>
        </article>
      </div>
    </section>
  );
}

export default async function JourneysPage({ searchParams }: Props) {
  const page = selection(await searchParams);
  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: title }}>
      <ReadingTitle title={page.title} />
      <div className="@container">
        <div className="mx-auto max-w-[45rem] [overflow-wrap:anywhere] @4xl:max-w-[65rem]">
          {page.journey ? <JourneyReader journey={page.journey} stage={page.stage} /> : <JourneyCatalogue invalid={page.invalid} />}
        </div>
      </div>
    </AppShell>
  );
}
