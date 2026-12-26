import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { AppShell } from "@/components/layout/AppShell";
import { PracticePreferences } from "@/components/learn/PracticeControls";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { FeaturedScripture } from "@/components/learn/Scripture";
import { dailyEncouragement } from "@/lib/learn/encouragement";
import { devotionVerse } from "@/lib/learn/readings";

type Props = { searchParams: Promise<{ reading?: string | string[] }> };
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const eyebrow = "text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase";
const encouragement = cache(dailyEncouragement);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { reading } = await searchParams;
  const item = encouragement(reading);
  return {
    title: `${item.title} · Daily encouragement`,
    description: item.message,
    alternates: { canonical: reading && !item.invalid ? item.path : "/learn/encouragement" },
    robots: item.invalid ? { index: false } : undefined,
  };
}

export default async function EncouragementPage({ searchParams }: Props) {
  const item = encouragement((await searchParams).reading);
  const { devotion } = item;
  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "Daily encouragement" }}>
      <ReadingTitle title={`${item.title} · Daily encouragement`} />
      <div className="@container mx-auto max-w-[45rem] [overflow-wrap:anywhere]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4">
          <Link className={link} href="/learn">← Back to Learn</Link>
          <PracticePreferences />
        </div>
        {item.invalid && (
          <p role="status" className="mb-4 text-sm leading-6 text-[var(--accent-hover)]">
            That reading is unavailable. Here’s today’s encouragement.
          </p>
        )}
        <article key={devotion.slug}>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
            <p className={eyebrow}>Daily encouragement</p>
            {item.current ? (
              <time dateTime={item.date} className="text-sm text-[var(--text-secondary)]">{item.dateLabel}</time>
            ) : (
              <Link href={{ pathname: "/learn/encouragement" }} className={link}>Today’s encouragement →</Link>
            )}
          </div>
          <h1 className="ga-display mt-3 text-[2rem] leading-[1.12] text-balance text-[var(--cream)] @lg:text-[2.75rem]">{item.title}</h1>
          <p className="ga-reading-copy mt-4 mb-6 leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8">{item.message}</p>
          <FeaturedScripture reference={devotion.passage} excerpt={devotionVerse(devotion)} />
          <section className="mt-7">
            <h2 className={eyebrow}>A prayer</h2>
            <p className="ga-reading-copy mt-2 font-serif text-xl leading-8 text-[var(--cream)] @lg:text-2xl">{item.prayer}</p>
          </section>
          <section className="mt-7 rounded-2xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.065] px-5 pt-5 pb-3">
            <h2 className="text-xs font-bold tracking-[0.13em] text-[var(--teal)] uppercase">A small practice</h2>
            <p className="ga-reading-copy mt-2 leading-7">{item.practice}</p>
            <Link href={{ pathname: "/journal" }} prefetch={false} className={`${link} mt-2`}>Open my journal →</Link>
          </section>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <Link href={item.href} className={link}>Read the full devotional →</Link>
            <CopyInvitation path={item.path} label="Copy encouragement link" />
          </div>
          <p className="mt-5 text-xs leading-5 text-[var(--text-secondary)]">
            The daily reading changes at midnight UTC. A copied link always opens this encouragement.
          </p>
        </article>
      </div>
    </AppShell>
  );
}
