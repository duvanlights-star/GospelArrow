import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { FaithInAction } from "@/components/learning/FaithInAction";
import { passageKey } from "@/lib/study/pairs";
import { ReflectionNotes } from "@/components/learning/ReflectionNotes";
import { ReviewReminder } from "@/components/learning/ReviewReminder";
import { weeks } from "@/lib/learn/weeks";
import { devotions } from "@/lib/learn/devotions";
import { devotionVerse, getPassage } from "@/lib/learn/readings";
import { promptsFor } from "@/lib/learning/reflections";
import { growthReview, weeklyReflectionPath } from "@/lib/learning/review";
import { gentleAlternatives } from "@/lib/learning/short-questions";
import { absoluteUrl, siteUrl } from "@/lib/seo";

const title = "Weekly reflections";
const description = "Pause with Scripture, bring the past week to God and choose one small step for the week ahead.";
const url = absoluteUrl("/learn/reflections");
export const metadata = { title, description, alternates: { canonical: url },
  openGraph: { title, description, url }, twitter: { title, description, card: "summary" } };
const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";

export default async function Reflections({ searchParams }: { searchParams: Promise<{ guide?: string | string[]; start?: string | string[] }> }) {
  const query = await searchParams;
  const { guide, reading, invalidTheme, invalidStart, href } = growthReview("week", new Date(), devotions, query.guide, query.start);
  const { passage, review: { label, start } } = guide;
  const week = weeks.find(item => item.slug === guide.slug)!;
  const lines = getPassage(passage)!;
  const { slug, title: topic, prayer } = week;
  const alternative = gentleAlternatives["devotion:" + reading.slug];
  const returnUrl = absoluteUrl(weeklyReflectionPath(slug, start));
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Prayer and reflection" }}>
    <article className="@container mx-auto max-w-[68rem] [overflow-wrap:anywhere]">
      <header className="mb-6">
        <Link prefetch={false} className={link} href="/today">← My Day with God</Link>
        <h1 className="ga-display mt-2 text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">{description}</p>
        {invalidTheme && <p role="status" className="mt-2 text-[var(--accent-hover)]">That guide is unavailable. Here is the current week.</p>}
        {invalidStart && !invalidTheme && <p role="status" className="mt-2 text-[var(--accent-hover)]">That date doesn’t match the weekly guide. {start ? "Here is the current week." : "This guide is open without a date."}</p>}
      </header>
      <div className="grid items-start gap-8 @3xl:grid-cols-[1fr_1.15fr]">
        <section className="min-w-0 rounded-3xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-5 @xl:p-7">
          <p className="text-sm font-bold text-[var(--accent-hover)]">{start ? <time dateTime={start}>{label} · UTC</time> : "From the weekly guides · Undated"}</p>
          <h2 className="ga-display mt-2 text-3xl text-[var(--cream)]">{topic}</h2>
          <p className="mt-3 leading-7">{week.intro}</p>
          <details key={slug} className="my-4 rounded-xl border border-white/15 px-4" open>
            <summary className="min-h-12 cursor-pointer py-3 font-semibold text-[var(--teal)]">{passage}</summary>
            <p className="mb-3 text-xs font-bold text-[var(--text-secondary)]">World English Bible</p>
            <div className="space-y-3 pb-4 font-serif text-lg leading-8 text-[var(--cream)]">
              {lines.map(line => <p key={line.number} className="ga-reading-copy">
                <sup className="mr-2 font-sans text-xs font-bold text-[var(--teal)]">{line.number}</sup>{line.text}
              </p>)}
            </div>
          </details>
          <h3 className="font-bold text-[var(--accent-hover)]">A prayer for the week</h3>
          <p className="mt-2 leading-7">{prayer}</p>
          <div className="mt-3 flex flex-wrap gap-x-4">
            <Link prefetch={false} className={link} href={`/learn/week?guide=${slug}${start ? "&start=" + start : ""}`}>Weekly guide</Link>
            <Link prefetch={false} className={link} href={`/explore?passage=${passageKey(passage)}`}>Explore {passage}</Link>
            <Link prefetch={false} className={link} href="/learn/week#guides">Choose another guide</Link>
            <Link prefetch={false} className={link} href={href}>Spiritual growth review</Link>
          </div>
          <FaithInAction reading={week.devotion} />
        </section>
        <div className="min-w-0">
          <ReflectionNotes key={href} guide={{ slug, title: topic, passage, prompts: promptsFor(slug), prayer, returnUrl,
            alternative, alternativeVerse: alternative ? devotionVerse(reading) : undefined, weekLabel: start ? label : "Undated" }} />
          <ReviewReminder kind="reflection" origin={siteUrl} />
            <Link className={link + " mt-2"} prefetch={false} href={{ pathname: "/learn/plan" }}>Choose a reading plan →</Link>
        </div>
      </div>
    </article>
  </AppShell>;
}
