"use client";

import { useState } from "react";
import { GoodNewsLibrary } from "@/components/learn/GoodNewsLibrary";
import { HistoryGallery } from "@/components/learn/HistoryGallery";

const sections = {
  "The Good News": "Understand who Jesus is, why He came, and what it means to receive new life through the Holy Spirit.",
  "Biblical Figures": "Meet the people whose faith, obedience, failures, and courage help us understand God’s story throughout Scripture.",
  "Kingdom Messengers": "Discover how believers can carry the message of Christ through service, creativity, leadership, and everyday life.",
} as const;

type Section = keyof typeof sections;

export function LearnSections() {
  const [active, setActive] = useState<Section>("The Good News");

  return <div>
    <div className="mb-8 rounded-2xl border border-[var(--sky)]/20 bg-gradient-to-r from-[var(--sky-glow)] via-white/[0.025] to-[var(--teal-glow)] p-3 shadow-[0_14px_40px_rgba(0,0,0,0.1)]">
      <div role="tablist" aria-label="Learn sections" className="flex flex-wrap gap-2">
        {(Object.keys(sections) as Section[]).map((section) => <button key={section} type="button" role="tab" aria-selected={active === section} onClick={() => setActive(section)} className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition ${active === section ? "border-[var(--accent)] bg-[var(--accent)] text-[#201b0c] shadow-[0_8px_22px_var(--accent-glow)]" : "border-white/10 bg-white/[0.045] text-[var(--text-secondary)] hover:border-[var(--sky)]/35 hover:bg-white/[0.075] hover:text-white"}`}>{section}</button>)}
      </div>
    </div>
    {active === "The Good News" ? <GoodNewsLibrary /> : <section><p className="mb-7 max-w-2xl leading-7 text-[var(--text-secondary)]">{sections[active]}</p><HistoryGallery kind={active === "Biblical Figures" ? "figures" : "messengers"} /></section>}
  </div>;
}
