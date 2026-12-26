import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { ReflectionNotes } from "@/components/learning/ReflectionNotes";
import { PlanReview } from "@/components/learning/PlanReview";
import { ReviewReminder } from "@/components/learning/ReviewReminder";
import { FaithInAction } from "@/components/learning/FaithInAction";
import { devotionVerse, getPassage } from "@/lib/learn/readings";
import { devotions } from "@/lib/learn/devotions";
import { growthReview, weeklyReflectionPath } from "@/lib/learning/review";
import { selectPlanReview, type ReviewPlanQuery } from "@/lib/learning/plan-review";
import { discipleshipPlans } from "@/lib/learning/paths";
import * as prompts from "@/lib/learning/short-questions";
import { careNotes } from "@/lib/explore/care";
import { passageKey } from "@/lib/study/pairs";
import { absoluteUrl, siteUrl } from "@/lib/seo";

const title = "Spiritual growth review";
const description = "Take a quiet moment with Scripture to reflect on prayer, service and your next step with Jesus.";
export const metadata = { title, description, alternates: { canonical: "/learn/review" } };
const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const periodLink = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-bold text-[var(--cream)] hover:underline aria-[current=page]:bg-[var(--accent-hover)] aria-[current=page]:text-[#201e0e]";

type Query = ReviewPlanQuery & { period?: string | string[]; theme?: string | string[]; start?: string | string[] };

export default async function ReviewPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const fromPlan = query.plan !== undefined || query.days !== undefined || query.week !== undefined;
  if (fromPlan) {
    const plan = selectPlanReview(discipleshipPlans, query, prompts);
    if (plan) return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Reflect on your reading plan" }}>
      <PlanReview key={plan.href} plan={plan} origin={siteUrl} />
    </AppShell>;
  }
  const { guide, reading, invalid, invalidTheme, invalidStart, themes, archive, href } =
    growthReview(query.period, new Date(), devotions, query.theme, query.start);
  const { label, period, start } = guide.review;
  const isCurrent = start === themes[0].start;
  const lines = getPassage(reading.passage)!;
  const note = careNotes[reading.passage];
  const alternative = prompts.gentleAlternatives["devotion:" + reading.slug];
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "A private pause for prayer" }}>
    <article className="@container mx-auto max-w-[68rem] [overflow-wrap:anywhere]">
      <nav aria-label="Reflection options" className="mb-3 flex flex-wrap justify-between gap-x-4">
        <Link prefetch={false} href="/learn/journey" className={link}>← My discipleship journey</Link>
        <Link prefetch={false} href={period === "week" ? weeklyReflectionPath(guide.slug, start) : "/learn/reflections"} className={link}>Weekly guide questions →</Link>
      </nav>
      <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{title}</h1>
      {fromPlan && <p role="status" className="mt-3 text-[var(--accent-hover)]">That plan section is unavailable. <Link className={link} href={{ pathname: "/learn/plan" }} prefetch={false}>Choose a reading plan</Link> or use the review below.</p>}
      <p className="mt-2 max-w-2xl leading-7 text-[var(--text-secondary)]">A new theme begins {period === "week" ? "each Monday" : "on the first of each month"}. Choose a date to look back, or pick a theme for any time.</p>
      <div className="my-5 flex flex-wrap items-center gap-4">
        <nav className="inline-flex flex-wrap gap-1 rounded-full border border-white/15 p-1" aria-label="Review period">
          <Link className={periodLink} aria-current={period === "week" ? "page" : undefined} href="/learn/review" prefetch={false}>Weekly</Link>
          <Link className={periodLink} aria-current={period === "month" ? "page" : undefined} href="/learn/review?period=month" prefetch={false}>Monthly</Link>
        </nav>
        <p className="text-sm font-bold text-[var(--teal)]">{start ? <time dateTime={start}>{label} · UTC</time> : label}</p>
      </div>
      {invalid && <p role="status" className="mb-4">That period is unavailable. Here’s the weekly review.</p>}
      {invalidTheme && <p role="status" className="mb-4">That theme is unavailable. Here’s the current reading.</p>}
      {invalidStart && !invalidTheme && <p role="status" className="mb-4">That date doesn’t match a scheduled review. {start ? "Here’s the current reading." : "This theme is open without a date."}</p>}
      <div className="mb-6 grid items-start gap-2 @2xl:grid-cols-2">
        <details key={"recent-" + href} className="rounded-2xl border border-white/15 px-4">
          <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[var(--teal)]">Choose a recent theme</summary>
          <nav aria-label="Recent dated reviews" className="divide-y divide-white/10 pb-2">
            {themes.map((item, i) => <Link key={item.start} className="block min-h-11 rounded-sm py-2 text-sm text-[var(--teal)] hover:text-white aria-[current=page]:text-[var(--cream)]"
              prefetch={false} href={item.href} aria-current={item.start === start ? "page" : undefined}>
              <span className="block text-[var(--text-secondary)]">{i === 0 && "Current · "}<time dateTime={item.start}>{item.label}</time></span>
              <span className="font-bold underline underline-offset-4">{item.title}</span>
            </Link>)}
          </nav>
        </details>
        <details key={"all-" + href} className="rounded-2xl border border-white/15 px-4">
          <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[var(--teal)]">Browse all 24 themes</summary>
          <p className="mb-3 text-sm leading-6 text-[var(--text-secondary)]">These questions are undated. Choose a reading that fits your life today.</p>
          {(["week", "month"] as const).map(kind => <details key={kind} className="border-t border-white/15">
            <summary id={kind + "-themes"} className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[var(--cream)]">{kind === "week" ? "Weekly themes" : "Monthly themes"} (12)</summary>
            <nav aria-labelledby={kind + "-themes"} className="divide-y divide-white/10 pb-2">
              {archive[kind].map(item => <Link key={item.slug} href={item.href} prefetch={false}
                aria-current={href === item.href ? "page" : undefined}
                className="block min-h-11 rounded-sm py-2 text-sm text-[var(--teal)] hover:text-white aria-[current=page]:text-[var(--cream)]">
                <span className="font-bold underline underline-offset-4">{item.title}</span>
                <span className="mt-1 block text-[var(--text-secondary)]">{item.passage}</span>
              </Link>)}
            </nav>
          </details>)}
        </details>
      </div>
      <div className="grid items-start gap-8 @3xl:grid-cols-[1fr_1.15fr]">
        <section className="min-w-0 rounded-3xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-5 @xl:p-7">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p className="text-sm font-bold text-[var(--accent-hover)]">{isCurrent ? (period === "week" ? "This week’s guide" : "This month’s theme") : start ? "Revisiting a theme" : "A theme for any time"}</p>
            <a className={link} href="#questions">Go to questions ↓</a>
          </div>
          <h2 className="ga-display mt-1 text-3xl leading-tight text-[var(--cream)]">{guide.title}</h2>
          {start && !isCurrent && <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Think back to the {period} shown above as you answer. What might you carry into today?</p>}
          {note && <aside className="my-3 border-s-2 border-[var(--accent)] ps-3 text-sm leading-6"><strong>GospelArrow reading note</strong> · {note}</aside>}
          <details key={guide.slug} className="my-3 border-y border-white/15">
            <summary className="min-h-12 cursor-pointer py-3 font-semibold text-[var(--teal)]">Read {reading.passage}</summary>
            <p className="mb-2 text-sm text-[var(--text-secondary)]">World English Bible</p>
            <div className="space-y-3 pb-4 font-serif text-lg leading-8">
              {lines.map(line => <p key={line.number} className="ga-reading-copy"><sup className="mr-2 font-sans text-xs font-bold">{line.number}</sup>{line.text}</p>)}
            </div>
          </details>
          <p className="ga-reading-copy leading-7">{reading.reflection}</p>
          <Link className={link} prefetch={false} href={`/explore?passage=${passageKey(reading.passage)}`}>Explore {reading.passage} →</Link>
          <h3 className="mt-3 font-bold text-[var(--accent-hover)]">A prayer</h3>
          <p className="mt-2 font-serif text-xl leading-8">{reading.prayer}</p>
          <FaithInAction reading={reading.slug} />
        </section>
        <div className="min-w-0">
          <ReflectionNotes key={href} guide={{ ...guide, alternative, alternativeVerse: alternative ? devotionVerse(reading) : undefined,
            returnUrl: absoluteUrl(href) }} />
          <ReviewReminder key={period} kind={period} origin={siteUrl} />
          <Link className={link + " mt-2"} prefetch={false} href={{ pathname: "/learn/plan" }}>Choose a reading plan →</Link>
        </div>
      </div>
    </article>
  </AppShell>;
}
