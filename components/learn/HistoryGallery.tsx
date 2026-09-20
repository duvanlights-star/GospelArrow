"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { mergePublishedLearnContent, type LearnContentRow, type LearnPersonContent } from "@/lib/learn/content";
import { defaultLearnPeople } from "@/lib/learn/defaults";

export function HistoryGallery({ kind }: { kind: "figures" | "messengers" }) {
  const [people, setPeople] = useState<LearnPersonContent[]>(() => defaultLearnPeople(kind));
  const [selected, setSelected] = useState<LearnPersonContent | null>(null);

  useEffect(() => {
    let active = true;
    const defaults = defaultLearnPeople(kind);
    setPeople(defaults);
    setSelected(null);
    createClient().rpc("get_published_learn_content", { requested_kind: kind === "figures" ? "figure" : "messenger" }).then(({ data, error }) => {
      if (!active || error || !data) return;
      setPeople(mergePublishedLearnContent(defaults, data as LearnContentRow[]));
    });
    return () => { active = false; };
  }, [kind]);

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selected]);

  const selectedStory = selected ? [...selected.biography, ...selected.additions] : [];
  const storyBeginning = selectedStory[0] ?? "";
  const storyMiddle = selectedStory.slice(1, -1).join(" ") || storyBeginning;
  const storyImpact = selectedStory.length > 1 ? selectedStory[selectedStory.length - 1] : storyBeginning;

  return <>
    <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {people.map((person) => <button key={person.name} type="button" onClick={() => setSelected(person)} className="group flex h-[22rem] flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[var(--bg-tertiary)] to-[var(--bg-secondary)] text-left shadow-[0_14px_35px_rgba(0,0,0,0.1)] transition hover:-translate-y-1 hover:border-[var(--accent)]/70 hover:shadow-[0_18px_45px_rgba(0,0,0,0.17)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
        <div className="relative h-32 shrink-0 overflow-hidden bg-black/20"><img src={person.image} alt={`${person.name} historical visual`} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#20261e]/65 to-transparent" /></div>
        <div className="flex min-h-0 flex-1 flex-col p-4"><p className="line-clamp-2 min-h-7 text-[10px] font-semibold uppercase leading-4 tracking-[0.14em] text-[var(--accent)]">{person.dates}</p><h3 className="mt-1 line-clamp-1 text-lg font-bold">{person.name}</h3><p className="mt-1 line-clamp-1 text-xs text-[var(--text-muted)]">{person.theme}</p><p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">{person.summary}</p><span className="mt-auto pt-3 text-sm font-semibold text-[var(--accent-hover)]">Read more <span aria-hidden="true">→</span></span></div>
      </button>)}
    </div>
    {selected && <div role="dialog" aria-modal="true" aria-labelledby="history-title" aria-describedby="history-biography" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 md:p-6" onClick={() => setSelected(null)}><article className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/10 bg-[var(--bg-secondary)] shadow-2xl" onClick={(event) => event.stopPropagation()}>
      <div className="relative"><img src={selected.image} alt={`${selected.name} historical visual`} decoding="async" className="h-44 w-full object-cover md:h-64" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" /><button type="button" aria-label={`Close ${selected.name} biography`} onClick={() => setSelected(null)} className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/75 text-3xl leading-none text-white hover:bg-black">×</button></div><div className="border-b border-white/10 bg-black/10 px-6 py-2 md:px-9"><p className="line-clamp-2 text-[10px] leading-4 text-[var(--text-muted)]">{selected.dates}</p></div>
      <div className="p-6 md:p-9"><h2 id="history-title" className="text-3xl font-extrabold">{selected.name}</h2><p className="mt-2 text-sm font-semibold text-[var(--accent-hover)]">{selected.theme}</p>
        <section className="mt-7 max-w-3xl rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent-glow)] p-5"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">Mission</p><p className="mt-2 text-base leading-7 text-[var(--text-secondary)]">{selected.mission}</p></section>
        {selected.videoId && <section className="mt-7 max-w-3xl"><div className="rounded-2xl border border-[var(--accent)]/25 bg-gradient-to-br from-[var(--accent-glow)] via-black/10 to-black/20 p-4 shadow-[0_12px_35px_rgba(0,0,0,0.18)] md:p-5"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><h3 className="text-xl font-bold">{selected.videoTheme ?? selected.theme}</h3><p className="text-xs text-[var(--text-muted)]">{selected.videoSource}</p></div><div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-black shadow-lg"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${selected.videoId}`} title={selected.videoTitle ?? `Animated story about ${selected.name}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs leading-5 text-[var(--text-muted)]">An animated introduction to this story.</p><a href={`https://www.youtube.com/watch?v=${selected.videoId}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[var(--accent-hover)] hover:text-white">Open on YouTube ↗</a></div></div></section>}
        <section id="history-biography" className="mt-10 max-w-3xl"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">Biography</p><h3 className="mt-1 text-2xl font-bold">Who is {selected.name}?</h3><div className="mt-7 space-y-7"><section><h4 className="text-lg font-bold text-white">The beginning</h4><p className="mt-2 text-base leading-8 text-[var(--text-secondary)]">{storyBeginning}</p></section><section><h4 className="text-lg font-bold text-white">The journey</h4><p className="mt-2 text-base leading-8 text-[var(--text-secondary)]">{storyMiddle}</p></section><section><h4 className="text-lg font-bold text-white">The impact</h4><p className="mt-2 text-base leading-8 text-[var(--text-secondary)]">{storyImpact}</p></section></div></section>
      </div>
    </article></div>}
  </>;
}
