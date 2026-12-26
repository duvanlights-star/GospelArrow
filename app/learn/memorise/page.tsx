import type { Metadata, Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Collection } from "@/components/memory/Collection";
import { Practice } from "@/components/memory/Practice";
import { memorySelection, references, starters } from "@/lib/memory/selection";
import { absoluteUrl } from "@/lib/seo";

type Props = { searchParams: Promise<{ verse?: string | string[] }> };
const title = "Memorise Scripture";
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] underline-offset-4 hover:underline";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { verse } = memorySelection((await searchParams).verse);
  return {
    title: verse.reference + " · " + title,
    description: "Practise a World English Bible verse, read its setting and choose when to revisit it.",
    alternates: { canonical: absoluteUrl("/learn/memorise") },
  };
}

function GrowingWord() {
  return (
    <svg viewBox="0 0 220 145" fill="none" aria-hidden="true" className="hidden w-[22%] max-w-48 shrink-0 @2xl:block">
      <circle cx="110" cy="72" r="68" fill="#263e35" />
      <circle cx="110" cy="72" r="58" stroke="#b1d5ad" strokeDasharray="1 6" />
      <path d="M15 88q48-8 95 14 48-22 95-14l8 40q-57-6-103 10-46-16-103-10Z" fill="#98623b" />
      <path d="M25 79q49-7 85 23v32q-42-25-94-16Z" fill="#f3d9a1" />
      <path d="M195 79q-49-7-85 23v32q42-25 94-16Z" fill="#fff1cd" />
      <path d="M38 88q27-1 57 16m-60-8q29 0 60 15m-63-7q33 0 63 14m30-14q27-17 57-16m-57 23q29-15 60-15m-60 22q30-14 63-14" stroke="#bd9157" strokeWidth="2" strokeLinecap="round" />
      <path d="M109 97Q92 54 129 23m-24 48Q94 47 77 41m31 40q14-21 34-23" stroke="#b9dd9a" strokeWidth="3" strokeLinecap="round" />
      <path d="M105 64Q78 64 66 35q33 0 39 29Z" fill="#79b693" />
      <path d="M110 78q10-32 44-25-10 26-44 25Z" fill="#a9d795" />
      <path d="M111 48q-1-26 26-32-3 23-26 32Z" fill="#e1cf76" />
      <path d="m161 24 2 9 10 2-10 2-2 9-2-9-9-2 9-2ZM57 52l2 7 6 1-6 2-2 6-1-6-7-2 7-1Z" fill="#ffda8b" />
      <path d="m151 94 9-3 6 45-6-4-4 6Z" fill="#be5738" />
    </svg>
  );
}

export default async function Memorise({ searchParams }: Props) {
  const { verse, passage, id, invalid, explore } = memorySelection((await searchParams).verse);
  return (
    <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Read, recall and revisit" }}>
      <article className="@container mx-auto max-w-6xl [overflow-wrap:anywhere]">
        <header className="mb-5 flex items-center justify-between gap-6">
          <div>
            <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @xl:text-5xl">{title}</h1>
            <p className="mt-2 max-w-xl leading-7 text-[var(--text-secondary)]">Read slowly, then hide a few words. Say the verse aloud or type what you remember.</p>
            <div className="mt-1 flex flex-wrap gap-x-5">
              <a className={link} href="#choose">Choose a verse ↓</a>
              <a className={link} href="#saved">Saved verses ↓</a>
            </div>
          </div>
          <GrowingWord />
        </header>
        {invalid && <p role="status" className="mb-4 text-sm leading-6 text-[var(--accent-hover)]">
          That reference isn’t in these readings. Try {verse.reference} or <a className="font-bold underline" href="#choose">choose another verse</a>.
        </p>}
        <div className="grid min-w-0 items-start gap-6 @4xl:grid-cols-[minmax(0,1.65fr)_minmax(18rem,1fr)] @5xl:gap-8">
          <Practice key={id} verse={verse}>
            <details className="mt-4 rounded-xl border border-white/15 px-4">
              <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[var(--accent-hover)]">Read in context · {passage.reference}</summary>
              <p className="text-sm text-[var(--text-secondary)]">World English Bible{passage.verses.length === 1 && " · This selection contains one verse."}</p>
              <blockquote className="mt-3 space-y-3">
                {passage.verses.map(line => (
                  <p key={line.reference} aria-current={line.reference === verse.reference ? "true" : undefined}
                    className="ga-reading-copy font-serif text-lg leading-8 aria-current:border-s-2 aria-current:border-[var(--accent)] aria-current:ps-3 aria-current:text-[var(--cream)]">
                    <sup className="font-sans text-xs font-semibold text-[var(--teal)]">{line.number}</sup> {line.text}
                  </p>
                ))}
              </blockquote>
              <Link className={link + " my-3"} href={explore as Route} prefetch={false}>Open {passage.reference} in Explore →</Link>
            </details>
          </Practice>
          <Collection key={"deck-" + id} id={id} references={references} starters={starters} />
        </div>
        <nav className="mt-6 flex flex-wrap gap-x-6 border-t border-white/10 pt-3" aria-label="More ways to learn">
          <Link className={link} prefetch={false} href={{ pathname: "/learn/path" }}>Learning path →</Link>
          <Link className={link} prefetch={false} href="/study-tools">Bible study tools →</Link>
        </nav>
      </article>
    </AppShell>
  );
}
