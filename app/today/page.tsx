import Link from "next/link";
import { connection } from "next/server";
import { AppShell } from "@/components/layout/AppShell";
import { ReadingProvider } from "@/components/learn/ReadingProvider";
import { DailyProgress, SuggestedReading, WeeklyPractice } from "@/components/learning/DailyPractice";
import { ContinueStudy, GuidedJourneys } from "@/components/learning/GuidedJourneys";
import { ResumeCourse } from "@/components/courses/ResumeCourse";
import { Sunrise } from "@/components/learning/Sunrise";
import { DueReviews } from "@/components/memory/DueReviews";
import { dailyReading } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";
import { weekSelection } from "@/lib/learn/weeks";
import { groupStudies, guidedJourneys, outsidePaths, planDays, tracks } from "@/lib/learning/overview";
import { PlanLink } from "@/components/learning/PlanLink";
import { FaithInAction } from "@/components/learning/FaithInAction";
import { passageKey } from "@/lib/study/pairs";
import { absoluteUrl } from "@/lib/seo";

const title = "My Day with God";
const description = "Read today’s Scripture, pray, revisit a verse and find a next step from your reading focus.";
const url = absoluteUrl("/today");
export const metadata = { title, description, alternates: { canonical: url },
  openGraph: { title, description, url }, twitter: { title, description, card: "summary" } };

const card = "min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-5 @xl:p-6";
const heading = "ga-display mb-3 text-2xl leading-tight text-[var(--cream)] @xl:text-3xl";
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export default async function Today() {
  await connection();
  const now = new Date();
  const { date, dateLabel, devotion } = dailyReading(now);
  const { week } = weekSelection(undefined, now);
  const excerpt = devotionVerse(devotion)!;
  const verse = passageKey(excerpt.verse.split("–")[0]);
  return <AppShell pageHeader={{ eyebrow: "Daily practice", title, description: "A little time with Scripture" }}>
    <ReadingProvider>
      <article className="@container mx-auto max-w-[74rem] [overflow-wrap:anywhere]">
        <header className="mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 @lg:mb-5">
          <div>
            <time className="text-sm font-bold text-[var(--teal)]" dateTime={date}>{dateLabel} · UTC</time>
            <h1 className="ga-display mt-1 text-3xl leading-tight text-[var(--cream)] @lg:text-4xl @xl:text-6xl">{title}</h1>
          </div>
          <div className="flex flex-wrap gap-x-4">
            <Link className={link} href="/learn/journey" prefetch={false}><span className="hidden @lg:inline">My discipleship journey →</span><span className="@lg:hidden">My journey →</span></Link>
            <Link className={link} href="/learn?section=library">My library →</Link>
          </div>
        </header>
        <div className="grid gap-5 @4xl:grid-cols-[minmax(0,1.65fr)_minmax(16rem,1fr)]">
          <section className="flex min-w-0 flex-col justify-center rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4 @4xl:col-start-2 @4xl:row-start-1 @4xl:p-6 [&>a]:self-start">
            <h2 className={heading}>Continue learning</h2>
            <SuggestedReading tracks={tracks} outside={outsidePaths} compact />
            <PlanLink plans={planDays} />
            <ContinueStudy paths={groupStudies} />
            <ResumeCourse />
          </section>
          <section className="@container/scripture ga-light-panel relative isolate overflow-hidden rounded-3xl p-5 text-[#213925] @xl:p-7 @4xl:col-start-1 @4xl:row-start-1 [&_:focus-visible]:outline-[#245133]!" aria-labelledby="daily-passage">
            <Sunrise />
            <div className="relative @lg/scripture:max-w-[66%]">
              <h2 id="daily-passage" className="text-sm font-extrabold tracking-widest text-[#675323] uppercase">Today’s Scripture</h2>
              <blockquote className="ga-reading-copy mt-4 font-serif text-2xl leading-snug text-pretty @xl/scripture:text-3xl">{excerpt.text}</blockquote>
              <p className="mt-3 text-sm font-semibold">{excerpt.verse} · World English Bible</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-bold">
                <Link className="inline-flex min-h-12 items-center rounded-xl bg-[#264730] px-4 py-2 text-[#fff8e0] hover:bg-[#385f42]" href="/learn?section=daily" prefetch={false}>Read today’s devotional →</Link>
                <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`/explore?passage=${passageKey(devotion.passage)}&verse=${verse}`} prefetch={false}>Explore {devotion.passage}</Link>
              </div>
            </div>
          </section>
        </div>
        <div className="mt-5 grid items-start gap-5 @4xl:grid-cols-[minmax(0,1.65fr)_minmax(16rem,1fr)]">
          <section className={card}>
            <h2 className={heading}>{devotion.title}</h2>
            <p className="ga-reading-copy leading-7">{devotion.reflection}</p>
            <div className="mt-5 border-l-2 border-[var(--accent-hover)] pl-4">
              <h3 className="font-bold text-[var(--accent-hover)]">A prayer for today</h3>
              <p className="mt-1 font-serif text-xl leading-8 text-[var(--cream)]">{devotion.prayer}</p>
            </div>
            <h3 className="mt-5 font-bold text-[var(--teal)]">Put it into practice</h3>
            <p className="mt-1 leading-7">{devotion.action}</p>
            <FaithInAction reading={devotion.slug} />
            <DailyProgress id={"devotion:" + devotion.slug} />
            <a className={link + " mt-2"} href={"/learn/offline?reading=" + devotion.slug} download={"gospelarrow-" + devotion.slug + ".txt"}>Download this Bible study (TXT) ↓</a>
          </section>
          <div className="grid min-w-0 gap-5">
            <section className={card}>
              <h2 className={heading}>Verse practice</h2>
              <div className="flex flex-wrap items-center gap-x-5 [&>p]:w-full">
                <DueReviews />
                <Link className={link + " mt-2"} href={`/learn/memorise?verse=${verse}&passage=${passageKey(devotion.passage)}`} prefetch={false}>Practise {excerpt.verse.split("–")[0]}</Link>
              </div>
            </section>
            <section className={card}>
              <h2 className={heading}>This week</h2>
              <WeeklyPractice guide={week} />
              <Link className={link} href="/learn/reflections" prefetch={false}>Weekly reflections →</Link>
            </section>
            <div className={card}>
              <GuidedJourneys paths={guidedJourneys} compact />
            </div>
            <nav aria-label="Study, prayer and care" className="flex flex-wrap gap-x-5">
              <Link className={link} href="/learn/path" prefetch={false}>My learning path</Link>
              <Link className={link} href="/courses" prefetch={false}>Deeper Bible courses</Link>
              <Link className={link} href="/learn/review" prefetch={false}>Spiritual growth review</Link>
              <Link className={link} href="/journal" prefetch={false}>Prayer journal</Link>
              <Link className={link} href="/churches/support" prefetch={false}>Church community support</Link>
            </nav>
          </div>
        </div>
      </article>
    </ReadingProvider>
  </AppShell>;
}
