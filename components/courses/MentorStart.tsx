"use client";

import { useState } from "react";
import { CopyText } from "./CopyText";

const roles = [
  {
    label: "Find a mentor",
    intro: "Think of a mature Christian you know who listens well and respects your decisions. If nobody comes to mind, ask a trusted church leader about their mentoring process.",
    ask: "I’m looking for someone to read Scripture with and learn from. Would you consider being a mentor?",
  },
  {
    label: "Offer support",
    intro: "Begin with what the other person wants to explore. Be clear about the time you can offer. If your role makes it hard for them to decline, let them approach you through a trusted leader.",
    ask: "If you’re looking for someone to read Scripture with, I’d be glad to listen and share what I’ve learned.",
  },
  {
    label: "Learn as peers",
    intro: "Ask a Christian friend to meet as equals. Take turns opening the passage and asking the first question. Leave room for different answers.",
    ask: "I’d like to learn alongside you. We could take turns leading the conversation.",
  },
];

export function MentorStart({ invitation }: { invitation: string }) {
  const [role, setRole] = useState(0);
  const text = roles[role].ask + "\n\n" + invitation;
  return <section className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 sm:p-6">
    <h2 className="ga-display text-2xl text-[var(--cream)]">How would you like to begin?</h2>
    <div role="group" aria-label="Your role" className="my-4 flex flex-wrap gap-2 print:hidden">
      {roles.map((item, index) => <button key={item.label} type="button" aria-pressed={role === index} onClick={() => setRole(index)}
        className="min-h-11 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm font-bold hover:border-current aria-pressed:border-[var(--teal)] aria-pressed:bg-[var(--teal-glow)] aria-pressed:text-[var(--teal)]">{item.label}</button>)}
    </div>
    <p className="leading-7 text-[var(--text-secondary)]" aria-live="polite">{roles[role].intro}</p>
    <h3 className="mt-5 font-semibold text-[var(--accent-hover)]">An invitation you can adapt</h3>
    <p className="my-3 select-text border-s-2 border-[var(--accent)]/60 ps-4 leading-7 whitespace-pre-line">{text}</p>
    <CopyText label="Copy invitation" text={text} />
    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Only the words above are copied. GospelArrow doesn’t contact anyone.</p>
  </section>;
}
