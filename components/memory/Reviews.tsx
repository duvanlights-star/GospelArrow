"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { createDeck, reviewSchedule } from "@/lib/memory/reviews";
import { passageKey } from "@/lib/study/pairs";
import type { GuideLanguage } from "@/lib/gospel/languages";

// A single subscription also keeps temporary changes available across pages.
const deck = createDeck(() => window);
const serverSnapshot = () => null;
export function Day({ day, language = "en" }: { day: string; language?: GuideLanguage }) {
  const formatter = new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, { dateStyle: "medium", timeZone: "UTC" });
  return <time dateTime={day}>{formatter.format(new Date(day + "T00:00:00Z"))}</time>;
}

export function practiceLink(verse: string, language: GuideLanguage = "en") {
  return { pathname: "/learn/memorise", query: language === "en" ? { verse } : { verse, lang: language }, hash: "verse" } as const;
}

export function useReviews(references: string[]) {
  const catalogue = useMemo(() => new Map(references.map(reference => [passageKey(reference), reference])), [references]);
  const state = useSyncExternalStore(deck.subscribe, deck.snapshot, serverSnapshot);
  const schedule = useMemo(() => reviewSchedule(state, catalogue), [state, catalogue]);
  return { state, catalogue, ...schedule, change: deck.change };
}

export function ReviewSummary({ references }: { references: string[] }) {
  const { state, due, ordered } = useReviews(references);
  const next = due[0];
  return <>
    <p role="status" aria-atomic="true" className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
      {next ? due.length + (due.length === 1 ? " verse is" : " verses are") + " ready to revisit."
        : ordered.length ? <>Next review · <Day day={ordered[0].due} /></>
        : "Save a verse and choose when to revisit it."}
      {state?.temporary ? " Changes are temporary in this tab." : " Verse reviews are local to this browser."}
    </p>
    <Link className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] underline-offset-4 hover:underline"
      prefetch={false} href={next ? practiceLink(next.id) : ordered.length ? "/learn/memorise#saved" : "/learn/memorise"}>
      {next ? "Practise next due verse" : ordered.length ? "See saved verses" : "Memorise Scripture"} →
    </Link>
  </>;
}
