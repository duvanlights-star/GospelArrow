import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { ReflectionNotes } from "@/components/learning/ReflectionNotes";
import { FaithInAction } from "@/components/learning/FaithInAction";
import { getPassage } from "@/lib/learn/readings";
import { devotions } from "@/lib/learn/devotions";
import { growthReview } from "@/lib/learning/review";
import { careNotes } from "@/lib/explore/care";
import { passageKey } from "@/lib/study/pairs";

const title = "Spiritual growth review";
const description = "Take a quiet moment with Scripture to reflect on prayer, service and your next step with Jesus.";
export const metadata = { title, description, alternates: { canonical: "/learn/review" } };
const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
const periodLink = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-bold text-[var(--cream)] hover:underline aria-[current=page]:bg-[var(--accent-hover)] aria-[current=page]:text-[#201e0e]";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ period?: string | string[]; theme?: string | string[] }> }) {
  const query = await searchParams;
  const { guide, reading, invalid, invalidTheme, themes } = growthReview(query.period, new Date(), devotions, query.theme);
  const { label, period } = guide.review;
  const lines = getPassage(reading.passage)!;
  const note = careNotes[reading.passage];
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "A private pause for prayer" }}>
    <article className="@container mx-auto max-w-[68rem] [overflow-wrap:anywhere]">
      <nav aria-label="Reflection options" className="mb-3 flex flex-wrap justify-between gap-x-4">
        <Link prefetch={false} href="/learn/journey" className={link}>← My discipleship journey</Link>
        <Link prefetch={false} href={period === "week" ? `/learn/reflections?guide=${guide.slug}` : "/learn/reflections"} className={link}>Weekly guide questions →</Link>
      </nav>
      <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{title}</h1>
      <p className="mt-2 max-w-2xl leading-7 text-[var(--text-secondary)]">A new theme begins {period === "week" ? "each Monday" : "on the first of each month"}. Reflect on the {period} shown or choose a recent theme. Each question is optional.</p>
      <div className="my-5 flex flex-wrap items-center gap-4">
        <nav className="inline-flex flex-wrap gap-1 rounded-full border border-white/15 p-1" aria-label="Review period">
          <Link className={periodLink} aria-current={period === "week" ? "page" : undefined} href="/learn/review" prefetch={false}>Weekly</Link>
          <Link className={periodLink} aria-current={period === "month" ? "page" : undefined} href="/learn/review?period=month" prefetch={false}>Monthly</Link>
        </nav>
        <p className="text-sm font-bold text-[var(--teal)]">{label} · UTC</p>
      </div>
      {invalid && <p role="status" className="mb-4">That period is unavailable. Here’s the weekly review.</p>}
      {invalidTheme && <p role="status" className="mb-4">That theme is unavailable. Here’s the current reading.</p>}
      <div className="grid items-start gap-8 @3xl:grid-cols-[1fr_1.15fr]">
        <section className="min-w-0 rounded-3xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-5 @xl:p-7">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p className="text-sm font-bold text-[var(--accent-hover)]">{themes[0].slug === guide.slug ? (period === "week" ? "This week’s guide" : "This month’s theme") : "Revisiting a theme"}</p>
            <a className={link} href="#questions">Go to questions ↓</a>
          </div>
          <h2 className="ga-display mt-1 text-3xl leading-tight text-[var(--cream)]">{guide.title}</h2>
          <details key={period + guide.slug} className="my-1">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-[var(--teal)]">Choose a recent theme</summary>
            <nav aria-label="Review themes" className="divide-y divide-white/10">
              {themes.map(({ slug, title, label }, i) => <Link key={slug} className="block min-h-11 rounded-sm py-2 text-sm text-[var(--teal)] hover:text-white aria-[current=page]:text-[var(--cream)]"
                prefetch={false} href={`/learn/review?period=${period}&theme=${slug}`} aria-current={slug === guide.slug ? "page" : undefined}>
                <span className="block text-[var(--text-secondary)]">{i === 0 && "Current · "}{label}</span>
                <span className="font-bold underline underline-offset-4">{title}</span>
              </Link>)}
            </nav>
          </details>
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
        <ReflectionNotes key={period + label + guide.slug} guide={guide} />
      </div>
    </article>
  </AppShell>;
}
