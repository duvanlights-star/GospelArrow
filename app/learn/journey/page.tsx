import Link from "next/link";
import { connection } from "next/server";
import { AppShell } from "@/components/layout/AppShell";
import { Journey, JourneyVerses } from "@/components/learning/Journey";
import { SuggestedReading, WeeklyPractice } from "@/components/learning/DailyPractice";
import { WeekLandscape } from "@/components/learn/WeekLandscape";
import { readingList, tracks } from "@/lib/learning/overview";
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
      <nav className="mb-3 flex flex-wrap justify-between gap-x-4" aria-label="Journey options">
        <Link href="/today" className={link}>← My Day with God</Link>
        <Link href="/learn/review" className={link}>Spiritual growth review →</Link>
      </nav>
      <header className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#163935] to-[#38604d] p-5 @xl:p-8">
        <div className="@2xl:w-[62%]">
          <p className="text-xs font-bold tracking-widest text-[#ffdb81] uppercase">Following Jesus</p>
          <h1 className="ga-display mt-3 text-4xl leading-[1.07] text-balance text-[#fffae9] @xl:text-5xl @5xl:text-6xl">{title}</h1>
          <p className="mt-3 max-w-lg leading-7 text-[#e2f1e7]">Pick up a reading, revisit a verse or make time for someone this week.</p>
        </div>
        <div aria-hidden="true" className="-mx-5 -mb-5 h-24 @xl:-mx-8 @xl:-mb-8 @2xl:absolute @2xl:right-0 @2xl:bottom-0 @2xl:m-0 @2xl:h-full @2xl:w-[40%]"><WeekLandscape /></div>
      </header>
      <div className="mt-6 grid items-start gap-7 @4xl:grid-cols-[minmax(16rem,1fr)_minmax(0,1.45fr)]">
        <section className="rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-5">
          <h2 className={heading}>Your next reading</h2>
          <SuggestedReading tracks={tracks} />
        </section>
        <div className="@4xl:col-start-2 @4xl:row-span-3 @4xl:row-start-1">
          <Journey tracks={tracks} readings={readingList} />
        </div>
        <JourneyVerses references={references} />
        <section className="border-t border-white/10 pt-5">
          <h2 className={heading}>This week</h2>
          <WeeklyPractice guide={week} />
          <Link className={link} href="/learn/reflections">Weekly reflections →</Link>
        </section>
      </div>
    </article>
  </AppShell>;
}
