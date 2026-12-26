import Link from "next/link";
import { readingDiscussion } from "@/components/community/readingDiscussion";
import { PassageLink } from "@/components/learn/ReferenceList";
import { WeekStep } from "@/components/learn/WeekProgress";
import { discussionHref } from "@/lib/learn/discussion";
import { getPassage } from "@/lib/learn/readings";
import { scriptureHref } from "@/lib/learn/scripture";
import type { WeeklyGuideData } from "@/lib/learn/weeks";

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const headings = "ga-display text-2xl text-[var(--cream)] @lg:text-3xl";
const steps = [
  { number: 1, label: "Read", colour: "text-[var(--accent-hover)]" },
  { number: 2, label: "Pray", colour: "text-[var(--sky)]" },
  { number: 3, label: "An act of love", colour: "text-[var(--teal)]" },
] as const;

export function WeeklyGuide({ week }: { week: WeeklyGuideData }) {
  const reading = readingDiscussion(`devotion:${week.devotion}`);
  // An unknown discussion falls back to today's reading. Never place that
  // unrelated text or its question under a different guide.
  if (reading.context !== "selected") {
    return <p role="status">This passage is unavailable. <Link className={link} href="/learn?section=daily">Read today’s devotional</Link></p>;
  }
  const verses = getPassage(reading.passage);
  return (
    <article key={week.slug} className="@container min-w-0 [overflow-wrap:anywhere]">
      <p className="ga-reading-copy max-w-[46em] leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8">{week.intro}</p>
      <div className="mt-6 grid items-start gap-8 @5xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
        <section className="ga-surface min-w-0 rounded-2xl px-5 pt-5 pb-3 @lg:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className={headings}>{reading.passage}</h2>
            <p className="text-xs font-medium text-[var(--text-secondary)]">World English Bible</p>
          </div>
          {verses && (
            <blockquote cite={scriptureHref(reading.passage)} className="my-4 space-y-3 font-serif text-lg leading-8 text-[#f6f1e4] @lg:text-xl">
              {verses.map(({ number, text }) => (
                <p key={number} className="ga-reading-copy">
                  <sup className="mr-1.5 font-sans text-xs font-bold text-[var(--accent-hover)]">{number}</sup>{text}
                </p>
              ))}
            </blockquote>
          )}
          <PassageLink reference={reading.passage} />
          <div className="mt-2 border-t border-white/10 pt-2">
            <Link href={reading.href} className={link}>Read the devotional · {reading.title} <span aria-hidden="true">→</span></Link>
          </div>
        </section>
        <section className="min-w-0">
          <h2 className={headings}>Three practices for the week</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Take them at your own pace. Adapt each idea to what you can manage.</p>
          <ol className="mt-5 space-y-6">
            {steps.map(({ number, label, colour }, index) => {
              const { title, practice } = week.steps[index];
              return (
                <li key={number} id={`practice-${number}`} tabIndex={-1}
                  className="grid scroll-mt-24 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 @lg:gap-4">
                  <span aria-hidden="true" className={`flex size-8 items-center justify-center rounded-full border border-current/30 text-sm font-semibold ${colour}`}>{number}</span>
                  <div className="min-w-0">
                    <p className={`mt-1 text-xs font-bold tracking-[0.13em] uppercase ${colour}`}>{label}</p>
                    <h3 className="mt-1 text-lg leading-6 font-bold">{title}</h3>
                    <p className="ga-reading-copy mt-2 leading-7 text-[var(--text-secondary)]">{practice}</p>
                    {number === 2 && (
                      <p className="ga-reading-copy mt-4 border-l-2 border-[var(--sky)]/50 pl-4 font-serif text-xl leading-8 text-[var(--cream)]">
                        <span className="sr-only">A prayer. </span>{week.prayer}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <WeekStep slug={week.slug} step={number} />
                      <a className={link} href="#guide-text">Read {reading.passage} <span aria-hidden="true">↑</span></a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
      <section className="mt-8 rounded-2xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.065] p-5 @lg:p-6">
        <h2 className="text-xs font-bold tracking-[0.13em] text-[var(--teal)] uppercase">A question to consider</h2>
        <p className="ga-reading-copy mt-2 max-w-[36em] font-serif text-xl leading-8 text-[var(--cream)] @lg:text-2xl">{reading.question}</p>
        <div className="my-2 flex flex-wrap items-center gap-x-6">
          <Link className={link} href={{ pathname: "/journal" }} prefetch={false}>Open my journal <span aria-hidden="true">→</span></Link>
          <Link className={link} href={discussionHref(reading.id)} prefetch={false}>Discuss in Fellowship Chat <span aria-hidden="true">→</span></Link>
        </div>
        <p className="text-xs leading-5 text-[var(--text-secondary)]">Opening chat shares nothing. You can listen or choose what to send.</p>
      </section>
    </article>
  );
}
