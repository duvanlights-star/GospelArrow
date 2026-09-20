"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { mergePublishedLearnContent, type LearnContentRow, type LearnLessonContent } from "@/lib/learn/content";
import { defaultLearnLessons } from "@/lib/learn/defaults";

export function GoodNewsLibrary() {
  const [lessons, setLessons] = useState<LearnLessonContent[]>(defaultLearnLessons);
  const [activeChapter, setActiveChapter] = useState("gospel");
  const chapter = lessons.find((item) => item.slug === activeChapter) ?? lessons[0];

  useEffect(() => {
    let active = true;
    const defaults = defaultLearnLessons();
    createClient().rpc("get_published_learn_content", { requested_kind: "lesson" }).then(({ data, error }) => {
      if (!active || error || !data) return;
      const next = mergePublishedLearnContent(defaults, data as LearnContentRow[]);
      setLessons(next);
      setActiveChapter((current) => next.some((item) => item.slug === current) ? current : next[0]?.slug ?? "");
    });
    return () => { active = false; };
  }, []);

  if (!chapter) return <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-muted)]">Good News lessons are being prepared.</div>;

  return <section className="overflow-hidden rounded-2xl border border-[var(--accent)]/25 bg-[var(--bg-secondary)] shadow-[0_18px_50px_rgba(0,0,0,0.14)]">
    <div className="relative overflow-hidden bg-gradient-to-br from-[#4a391b] via-[#293327] to-[#1d302e] p-6 md:p-9">
      <span aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[var(--sky-glow)] blur-3xl" />
      <span aria-hidden="true" className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[var(--accent-glow)] blur-3xl" />
      <div className="relative">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">The Good News library</p>
      <h2 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight md:text-4xl">From the Gospel to life in the Spirit</h2>
      <p className="mt-4 max-w-3xl text-base leading-8 text-[#e0e3d8]">A welcoming place to understand who Jesus is, why He came, and how the Spirit of God forms a new kind of life in us.</p>
      </div>
    </div>
    <div className="border-y border-white/10 bg-white/[0.025] px-4 py-3 md:px-6">
      <div role="tablist" aria-label="Good News chapters" className="flex flex-wrap gap-2">
        {lessons.map((lesson) => <button key={lesson.slug} type="button" role="tab" aria-selected={activeChapter === lesson.slug} onClick={() => setActiveChapter(lesson.slug)} className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${activeChapter === lesson.slug ? "border-[var(--accent)] bg-[var(--accent)] text-[#201b0c]" : "border-transparent bg-white/[0.025] text-[var(--text-secondary)] hover:border-white/10 hover:bg-white/[0.06] hover:text-white"}`}>{lesson.label}</button>)}
      </div>
    </div>
    <article className="p-6 md:p-9">
      <header className="max-w-3xl border-b border-white/10 pb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{chapter.kicker}</p><h3 className="mt-3 text-2xl font-extrabold md:text-3xl">{chapter.title}</h3><p className="mt-4 text-base leading-8 text-[var(--text-secondary)]">{chapter.introduction}</p></header>
      <div className="mt-8 grid gap-9 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-9">{chapter.sections.map((section, index) => <section key={section.heading} className="max-w-3xl"><div className="flex items-start gap-3"><span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-glow)] text-xs font-bold text-[var(--accent-hover)]">{index + 1}</span><h4 className="text-xl font-bold">{section.heading}</h4></div><div className="ml-10 mt-3 space-y-4 text-[15px] leading-8 text-[var(--text-secondary)]">{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></section>)}</div>
        <aside className="space-y-4 lg:pt-1"><div className="rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-glow)] p-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Read in Scripture</p><ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-secondary)]">{chapter.scripture.map((reference) => <li key={reference}>{reference}</li>)}</ul></div><div className="rounded-xl border border-[var(--sky)]/20 bg-[var(--sky-glow)] p-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--sky)]">A prayer to begin</p><p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">{chapter.prayer}</p></div></aside>
      </div>
      <div className="mt-9 border-t border-white/10 pt-5 text-xs leading-6 text-[var(--text-muted)]">Read slowly, check the references in context, and discuss what you are learning with a trustworthy Christian community.</div>
    </article>
  </section>;
}
