import Link from "next/link";
import { connection } from "next/server";
import { AppShell } from "@/components/layout/AppShell";
import { Journey, JourneyVerses } from "@/components/learning/Journey";
import { WeeklyPractice } from "@/components/learning/DailyPractice";
import { ContinueStudy, GuidedJourneys } from "@/components/learning/GuidedJourneys";
import { ResumeCourse } from "@/components/courses/ResumeCourse";
import { WeekLandscape } from "@/components/learn/WeekLandscape";
import { groupStudies, guidedJourneys, outsidePaths, planDays, readingList, tracks } from "@/lib/learning/overview";
import { PlanLink } from "@/components/learning/PlanLink";
import { references } from "@/lib/memory/selection";
import { weekSelection } from "@/lib/learn/weeks";

const title = "My discipleship journey";
const description = "Choose a focus, find your next Bible reading, practise saved verses and reflect on your journey with Jesus.";
export const metadata = { title, description, alternates: { canonical: "/learn/journey" } };

const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const heading = "ga-display mb-3 text-2xl leading-tight text-[var(--cream)] @xl:text-3xl";

export default async function JourneyPage() {
  await connection();
  const { week } = weekSelection();
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Your next step with Jesus" }}>
    <article className="@container mx-auto max-w-[70rem] [overflow-wrap:anywhere]">
      <nav className="mb-1 flex flex-wrap justify-between gap-x-2 @lg:mb-3" aria-label="Journey options">
        <Link href="/today" className={link}>← My Day<span className="hidden @lg:inline">&nbsp;with God</span></Link>
        <Link href="/learn/review" className={link}><span className="hidden @lg:inline">Spiritual growth review →</span><span className="@lg:hidden">Growth review →</span></Link>
      </nav>
      <header className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#163935] to-[#38604d] px-4 py-2.5 @lg:rounded-3xl @lg:p-7">
        <div className="@lg:w-[67%]">
          <p className="mb-2 hidden text-xs font-bold tracking-widest text-[#ffdb81] uppercase @lg:block">Following Jesus</p>
          <h1 className="ga-display text-2xl leading-[1.1] text-balance text-[#fffae9] @lg:text-4xl @2xl:text-5xl @5xl:text-6xl">{title}</h1>
          <p className="mt-3 hidden max-w-lg leading-7 text-[#e2f1e7] @lg:block">Choose a reading, continue a guided journey or revisit a verse.</p>
        </div>
        <div aria-hidden="true" className="absolute right-0 bottom-0 hidden h-full w-[36%] @lg:block"><WeekLandscape /></div>
      </header>
      <div className="mt-3 grid items-start gap-7 @lg:mt-6 @4xl:grid-cols-[minmax(0,1.35fr)_minmax(16rem,1fr)]">
        <Journey tracks={tracks} readings={readingList} outside={outsidePaths}
          recommendation={<PlanLink plans={planDays} tracks={tracks} outside={outsidePaths} journeys={guidedJourneys} />}>
          <ContinueStudy paths={groupStudies} />
          <ResumeCourse />
        </Journey>
        <div className="grid min-w-0 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 @lg:p-5">
            <GuidedJourneys paths={guidedJourneys} />
          </div>
          <JourneyVerses references={references} />
          <section className="border-t border-white/10 pt-5">
            <h2 className={heading}>This week</h2>
            <WeeklyPractice guide={week} />
            <Link className={link} href="/learn/reflections">Weekly reflections →</Link>
          </section>
        </div>
      </div>
    </article>
  </AppShell>;
}
