import Link from "next/link";
import { connection } from "next/server";
import { AppShell } from "@/components/layout/AppShell";
import { ReadingProvider } from "@/components/learn/ReadingProvider";
import { DailyProgress, SuggestedReading, WeeklyPractice } from "@/components/learning/DailyPractice";
import { Sunrise } from "@/components/learning/Sunrise";
import { DueReviews } from "@/components/memory/DueReviews";
import { dailyReading } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";
import { weekSelection } from "@/lib/learn/weeks";
import { paths } from "@/lib/learning/paths";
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
const tracks = paths.map(({ id, label, sessions }) => ({
  id, label, sessions: sessions.map(({ id, title, passage, day }) => ({ id, title, passage, day })),
}));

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
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            <time className="text-sm font-bold text-[var(--teal)]" dateTime={date}>{dateLabel} · UTC</time>
            <h1 className="ga-display mt-2 text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{title}</h1>
          </div>
          <Link className={link} href="/learn?section=library">My library →</Link>
        </header>
        <section className="ga-light-panel relative isolate overflow-hidden rounded-3xl p-5 text-[#213925] @xl:p-8 @4xl:p-10 [&_:focus-visible]:outline-[#245133]!" aria-labelledby="daily-passage">
          <Sunrise />
          <div className="relative @2xl:max-w-[66%]">
            <h2 id="daily-passage" className="text-sm font-extrabold tracking-widest text-[#675323] uppercase">Today’s Scripture</h2>
            <blockquote className="ga-reading-copy mt-4 font-serif text-2xl leading-snug text-pretty @xl:text-3xl">{excerpt.text}</blockquote>
            <p className="mt-3 text-sm font-semibold">{excerpt.verse} · World English Bible</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-bold">
              <Link className="inline-flex min-h-12 items-center rounded-xl bg-[#264730] px-4 py-2 text-[#fff8e0] hover:bg-[#385f42]" href="/learn?section=daily" prefetch={false}>Read today’s devotional →</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`/explore?passage=${passageKey(devotion.passage)}&verse=${verse}`} prefetch={false}>Explore {devotion.passage}</Link>
            </div>
          </div>
        </section>
        <div className="mt-5 grid items-start gap-5 @3xl:grid-cols-[1.24fr_1fr]">
          <div className="grid min-w-0 gap-5">
            <section className={card}>
              <h2 className={heading}>{devotion.title}</h2>
              <p className="ga-reading-copy leading-7">{devotion.reflection}</p>
              <div className="mt-5 border-l-2 border-[var(--accent-hover)] pl-4">
                <h3 className="font-bold text-[var(--accent-hover)]">A prayer for today</h3>
                <p className="mt-1 font-serif text-xl leading-8 text-[var(--cream)]">{devotion.prayer}</p>
              </div>
              <h3 className="mt-5 font-bold text-[var(--teal)]">Put it into practice</h3>
              <p className="mt-1 leading-7">{devotion.action}</p>
              <DailyProgress id={"devotion:" + devotion.slug} />
            </section>
            <section className={card}>
              <h2 className={heading}>Verse practice</h2>
              <DueReviews />
              <Link className={link + " mt-2"} href={`/learn/memorise?verse=${verse}`} prefetch={false}>Practise {excerpt.verse.split("–")[0]}</Link>
            </section>
          </div>
          <div className="grid min-w-0 gap-5">
            <section className="rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-5 @xl:p-6">
              <h2 className={heading}>Continue learning</h2>
              <SuggestedReading tracks={tracks} />
            </section>
            <section className={card}>
              <h2 className={heading}>This week</h2>
              <WeeklyPractice guide={week} />
              <Link className={link} href="/learn/reflections" prefetch={false}>Weekly reflections →</Link>
            </section>
            <nav aria-label="Prayer and care" className="flex flex-wrap gap-x-5">
              <Link className={link} href="/journal" prefetch={false}>Prayer journal</Link>
              <Link className={link} href="/churches/support" prefetch={false}>Church community support</Link>
            </nav>
          </div>
        </div>
      </article>
    </ReadingProvider>
  </AppShell>;
}
