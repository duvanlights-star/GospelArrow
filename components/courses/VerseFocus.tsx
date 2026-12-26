"use client";

import Link from "next/link";
import { passageKey } from "@/lib/study/pairs";

import { useState } from "react";
import { CopyText } from "./CopyText";

type Props = { passage: string; verses: readonly { number: string; text: string }[]; url: string };

export function VerseFocus({ passage, verses, url }: Props) {
  const [number, setNumber] = useState("");
  const focus = verses.find(verse => verse.number === number);
  const chapter = passage.split(":")[0];
  return <div>
    <blockquote className="mt-4 leading-[1.85] [font-family:Georgia,serif] text-[1.27rem]">
      {verses.map(verse => <span key={verse.number} id={"verse-" + verse.number}
        className={"scroll-mt-28 rounded-sm target:bg-[var(--teal-glow)] " + (verse === focus ? "bg-[var(--accent-glow)]" : "")}>
        <sup className="font-sans text-xs font-bold text-[var(--teal)]">{verse.number}</sup> {verse.text} </span>)}
    </blockquote>
    <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 print:hidden">
      <label className="flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-[var(--cream)]">
        Choose a verse to discuss
        <select value={number} onChange={event => setNumber(event.currentTarget.value)}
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
    </div>
  </div>;
}
