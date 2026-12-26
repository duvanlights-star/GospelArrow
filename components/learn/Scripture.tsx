import Link from "next/link";
import { passageKey } from "@/lib/study/pairs";
import { BookIcon } from "@/components/ui/Icons";
import { PassageLink, ReferenceList, type ReferenceListProps } from "@/components/learn/ReferenceList";
import { featuredVerses, scriptureHref } from "@/lib/learn/scripture";
import { getPassage } from "@/lib/learn/readings";
import { careNotes } from "@/lib/explore/care";

export function Passage({ reference, primary = false }: { reference: string; primary?: boolean }) {
  const verses = getPassage(reference);
  if (!verses) return <PassageLink reference={reference} />;
  return (
    <details key={reference} className="group/passage">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-sm py-2 text-sm font-semibold text-[var(--accent-hover)] hover:text-white [&::-webkit-details-marker]:hidden">
        <BookIcon className="h-4 w-4 shrink-0" />
        <span className="[overflow-wrap:anywhere]">{primary && "Read "}{reference}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="ml-auto h-5 w-5 shrink-0 transition-transform group-open/passage:rotate-180">
          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="border-t border-white/10 pt-4 pb-2">
        {careNotes[reference] && <aside className="mb-4 border-s-2 border-[var(--accent)] ps-3 text-sm leading-6"><strong>GospelArrow reading note</strong> · {careNotes[reference]}</aside>}
        <p className="mb-3 text-xs font-medium text-[var(--text-secondary)]">World English Bible</p>
        <div className="space-y-3 font-serif text-[1.125rem] leading-8 text-[#f6f1e4] sm:text-xl">
          {verses.map(({ number, text }) => (
            <p key={number} className="ga-reading-copy"><sup className="mr-1.5 font-sans text-xs font-bold text-[var(--accent-hover)]">{number}</sup>{text}</p>
          ))}
        </div>
        <div className="mt-3"><PassageLink reference={reference} /></div>
      </div>
    </details>
  );
}

type Excerpt = { verse: string; text: string };

export function FeaturedScripture({ reference, excerpt }: { reference: string; excerpt?: Excerpt }) {
  const key = reference.trim().replace(/[-—]/g, "–");
  const quote = excerpt ?? (Object.hasOwn(featuredVerses, key) ? featuredVerses[key] : undefined);
  if (!key) return null;
  const firstVerse = quote?.verse.split("–")[0];
  return (
    <div className="rounded-r-xl border-l-2 border-[var(--accent)] bg-gradient-to-r from-[var(--accent)]/10 to-[var(--accent)]/[0.025] px-5 py-2 sm:px-7">
      {quote && (
        <figure className="pt-3">
          <blockquote cite={scriptureHref(reference)} className="ga-reading-copy font-serif text-xl leading-relaxed text-[var(--cream)] sm:text-2xl">
            {quote.text}
          </blockquote>
          <figcaption className="mt-3 mb-2 text-sm text-[var(--text-secondary)]">
            {quote.verse} <span aria-hidden="true">·</span> World English Bible
          </figcaption>
        </figure>
      )}
      <Passage reference={reference} primary />
      {firstVerse && <div className="flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4">
        <Link prefetch={false} href={`/explore?passage=${passageKey(key)}&verse=${passageKey(firstVerse)}`}>Explore {key}</Link>
        <Link prefetch={false} href={`/learn/memorise?verse=${passageKey(firstVerse)}&passage=${passageKey(key)}`}>Memorise {firstVerse}</Link>
      </div>}
    </div>
  );
}

export function ScriptureLinks(props: ReferenceListProps) {
  return <ReferenceList {...props} Passage={Passage} />;
}
