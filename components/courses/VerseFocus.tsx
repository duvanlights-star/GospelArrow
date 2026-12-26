"use client";

import Link from "next/link";
import { passageKey } from "@/lib/study/pairs";
import { checkPath, explorePath } from "@/lib/explore/links";

import { useSyncExternalStore } from "react";
import { CopyText } from "./CopyText";

type Props = { passage: string; verses: readonly { number: string; text: string }[]; url: string };

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  window.addEventListener("popstate", change);
  window.addEventListener("course-verse", change);
  return () => {
    window.removeEventListener("hashchange", change);
    window.removeEventListener("popstate", change);
    window.removeEventListener("course-verse", change);
  };
}

function chooseVerse(number: string) {
  const hash = number ? "#verse-" + number : "";
  window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
  window.dispatchEvent(new Event("course-verse"));
}

export function VerseFocus({ passage, verses, url }: Props) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const focus = verses.find(verse => "#verse-" + verse.number === hash);
  const number = focus?.number ?? "";
  const chapter = passage.split(":")[0];
  const reference = focus ? chapter + ":" + number : undefined;
  return <div>
    <blockquote className="mt-4 leading-[1.85] [font-family:Georgia,serif] text-[1.27rem]">
      {verses.map(verse => <span key={verse.number} id={"verse-" + verse.number}
        className={"scroll-mt-28 rounded-sm target:bg-[var(--teal-glow)] " + (verse === focus ? "bg-[var(--accent-glow)]" : "")}>
        <sup className="font-sans text-xs font-bold text-[var(--teal)]">{verse.number}</sup> {verse.text} </span>)}
    </blockquote>
    <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 print:hidden">
      <label className="flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-[var(--cream)]">
        Choose a verse to discuss
        <select value={number} onChange={event => chooseVerse(event.currentTarget.value)}
          className="ga-control min-h-11 max-w-full px-3 py-1 text-[var(--text-primary)]">
          <option value="">All verses</option>
          {verses.map(verse => <option key={verse.number} value={verse.number}>Verse {verse.number}</option>)}
        </select>
      </label>
      <div role="status">{focus && <p className="my-4 leading-7">
        <strong className="text-[var(--teal)]">{chapter}:{number}</strong> {focus.text}
      </p>}</div>
      {focus && <>
        <p className="mb-3 text-sm leading-6 text-[var(--text-secondary)]">Read it alongside the surrounding verses. What would be easy to miss if you read this one alone?</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <CopyText label="Copy verse and link" text={focus.text + "\n" + chapter + ":" + number + " · World English Bible\n" + url + "#verse-" + number} />
          <Link className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4" href={`/learn/memorise?verse=${passageKey(chapter + ":" + number)}`} prefetch={false}>Memorise {chapter}:{number}</Link>
        </div>
      </>}
      <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm font-semibold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4">
        <Link href={explorePath(passage, reference)} prefetch={false}>Explore {reference ?? passage} →</Link>
        <Link href={checkPath(passage, reference)} prefetch={false}>Check your understanding →</Link>
      </div>
    </div>
  </div>;
}
