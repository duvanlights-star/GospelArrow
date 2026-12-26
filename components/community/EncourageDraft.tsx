"use client";

import { useId, useRef, useState } from "react";
import { copyReply } from "@/lib/community/encourage";

const examples = {
  testimony: [
    { label: "Give thanks", text: "Thank you for trusting us with your story. I’m grateful for the chance to listen." },
    { label: "Share joy", text: "I’m so glad to hear your good news. Thank you for letting us celebrate with you." },
    { label: "Offer comfort", text: "I’m sorry for the pain you’ve described. I’m grateful you felt able to speak about it here." },
  ],
  talent: [
    { label: "Give thanks", text: "Thank you for taking the time to share this gift with our community." },
    { label: "Offer encouragement", text: "I appreciate the care you put into this. It encouraged me to think about how I can serve others too." },
  ],
  note: [
    { label: "Check in", text: "I thought of you today. If you’d like some company or a listening ear, I’d be glad to make time." },
    { label: "Give thanks", text: "I wanted to thank you for the kindness you’ve shown me. It meant a lot." },
  ],
};

type Props = { kind: keyof typeof examples };
type Result = Awaited<ReturnType<typeof copyReply>> | "copying" | "";

// Each example keeps its edits in this component only. Changing the post
// remounts the editor, so a reply can never follow another post.
export function EncourageDraft({ kind }: Props) {
  const options = examples[kind];
  const [selected, setSelected] = useState(0);
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Result>("");
  const area = useRef<HTMLTextAreaElement>(null);
  const hint = useId();
  const text = edits[selected] ?? options[selected].text;
  const note = kind === "note";
  const copying = result === "copying";

  async function copy() {
    setResult("copying");
    const outcome = await copyReply(text, value => navigator.clipboard.writeText(value));
    setResult(outcome);
    if (outcome === "manual") {
      area.current?.focus();
      area.current?.select();
    }
  }

  return (
    <details className="group/draft mt-3 border-t border-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 pt-2 text-sm font-bold text-[var(--cream)] hover:text-white [&::-webkit-details-marker]:hidden">
        <span>
          {note ? "Draft a private note" : "Draft a reply"}
          {!note && <span className="sr-only"> for this {kind === "testimony" ? "testimony" : "gift"}</span>}
        </span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5 shrink-0 group-open/draft:rotate-180">
          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="pt-2 pb-1">
        <p id={hint} className="text-sm leading-6 text-[var(--text-secondary)]">
          Choose words that fit and make them your own. Leave out personal details.
          GospelArrow won’t save or send this draft.
        </p>
        <div role="group" aria-label="Starting words" className="my-3 flex flex-wrap gap-2">
          {options.map(({ label }, index) => (
            <button type="button" key={label} aria-pressed={selected === index} disabled={copying}
              onClick={() => { setSelected(index); setResult(""); }}
              className="min-h-11 rounded-xl border border-white/15 px-3 text-sm text-[var(--text-secondary)] hover:bg-white/5 aria-pressed:border-[var(--teal)]/70 aria-pressed:bg-[var(--teal-glow)] aria-pressed:text-[var(--teal)]">
              {label}
            </button>
          ))}
        </div>
        <label className="text-sm font-semibold">
          {note ? "Your private note" : "Your private reply draft"}
          <textarea ref={area} autoComplete="off" maxLength={2000} rows={5} value={text} readOnly={copying}
            aria-describedby={hint} onChange={event => {
              setEdits({ ...edits, [selected]: event.currentTarget.value });
              setResult("");
            }}
            className="ga-control mt-2 block w-full resize-y p-3 text-base leading-6 font-normal text-[var(--text-primary)]" />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-x-4">
          <button type="button" disabled={copying || !text.trim()} onClick={() => void copy()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#211c0c] hover:bg-[var(--cream)] disabled:opacity-60">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
              <rect x="8" y="8" width="13" height="13" rx="2" /><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2" />
            </svg>
            {note ? "Copy note" : "Copy reply"}
          </button>
          <button type="button" disabled={copying || !Object.keys(edits).length}
            onClick={() => { setEdits({}); setResult(""); }}
            className="min-h-11 text-sm text-[var(--text-secondary)] underline underline-offset-4 disabled:opacity-60">
            Clear my edits
          </button>
        </div>
        <p role="status" className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">
          {result === "copied" ? (note ? "Text copied. Nothing has been sent." :
            "Text copied. Nothing has been posted. To share it, choose Comment on post and paste it there.") :
            result === "manual" ? "Clipboard unavailable. Copy the selected text manually." :
            copying ? "Copying…" : "Only the text above will go to your clipboard."}
        </p>
      </div>
    </details>
  );
}
