"use client";

import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { ScriptureLinks } from "@/components/learn/Scripture";
import type { LearnPersonContent } from "@/lib/learn/content";
import { useDialogFocus } from "@/lib/use-dialog-focus";

type GalleryProps = {
  kind: "figures" | "messengers";
  people: LearnPersonContent[];
};

export function HistoryGallery({ kind, people }: GalleryProps) {
  const [selected, setSelected] = useState<LearnPersonContent | null>(null);
  const closeReader = useCallback(() => setSelected(null), []);
  const dialogRef = useDialogFocus<HTMLDivElement>(Boolean(selected), closeReader);

  if (!people.length) return <p className="ga-empty text-[var(--text-secondary)]">More stories are being prepared.</p>;

  return (
    <>
      <div className="grid gap-5 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
        {people.map((person) => (
          <button
            key={person.slug}
            type="button"
            onClick={() => setSelected(person)}
            aria-haspopup="dialog"
            aria-label={`Read about ${person.name}`}
            className="ga-lift group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)] text-left hover:border-[var(--accent)]/70"
          >
            <span className="relative block aspect-[2/1] w-full overflow-hidden bg-gradient-to-br from-[#4d6246] to-[#293323]">
              <StoryArtwork slug={person.slug} src={person.image} />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <span className="ga-display absolute inset-x-5 bottom-4 text-2xl text-white [overflow-wrap:anywhere]">{person.name}</span>
            </span>
            <span className="flex w-full flex-1 flex-col p-5 [overflow-wrap:anywhere]">
              <span className="line-clamp-2 text-xs font-semibold text-[var(--accent-hover)]">{person.dates}</span>
              <span className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{person.summary}</span>
              <span className="mt-auto pt-5 text-sm font-bold text-white">Read the story <span aria-hidden="true" className="ml-1 text-[var(--accent-hover)]">→</span></span>
            </span>
          </button>
        ))}
      </div>
      {selected && createPortal(
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 md:p-6"
          onClick={closeReader}
        >
          <article className="max-h-[94dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[var(--bg-secondary)] shadow-2xl [overflow-wrap:anywhere]" onClick={(event) => event.stopPropagation()}>
            <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-[var(--bg-secondary)] py-3 pr-4 pl-5 sm:px-8">
              <h2 id="history-title" className="ga-display text-2xl text-[var(--cream)] sm:text-3xl">{selected.name}</h2>
              <button type="button" aria-label={`Close ${selected.name} biography`} onClick={closeReader} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M5 5l14 14m0-14L5 19" strokeLinecap="round" /></svg>
              </button>
            </header>
            <div className="relative aspect-[2/1] bg-[var(--bg-tertiary)] sm:aspect-[2.8/1]">
              <StoryArtwork slug={selected.slug} src={selected.image} />
            </div>
            <div className="space-y-7 p-5 sm:p-8">
              <div>
                <p className="text-sm font-semibold text-[var(--accent-hover)]">{selected.dates}</p>
                <h3 className="mt-1 text-xl font-bold">{selected.theme}</h3>
                {selected.mission && <p className="mt-3 font-serif text-xl leading-8 text-[var(--cream)]"><span className="sr-only">Mission. </span>{selected.mission}</p>}
              </div>
              <ScriptureLinks
                level="h3"
                heading={kind === "figures" ? "Read the story in Scripture" : "Scripture for reflection"}
                references={selected.scriptures}
              />
              <section className="space-y-4 border-t border-white/10 pt-6 leading-8 text-[var(--text-secondary)]">
                <h3 className="text-xl font-bold text-white">{selected.role || "Biography"}</h3>
                {[...selected.biography, ...selected.additions].map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </section>
              {selected.videoId && (
                <section className="border-t border-white/10 pt-6">
                  <h3 className="mb-4 text-xl font-bold">{selected.videoTitle || selected.videoTheme || selected.theme}</h3>
                  <iframe
                    className="aspect-video w-full rounded-xl border border-white/10 bg-black"
                    src={`https://www.youtube-nocookie.com/embed/${selected.videoId}`}
                    title={selected.videoTitle || `Video about ${selected.name}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm text-[var(--text-secondary)]">
                    <span>{selected.videoSource}</span>
                    <a href={`https://www.youtube.com/watch?v=${selected.videoId}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--accent-hover)] hover:text-white">Open on YouTube <span aria-hidden="true">↗</span></a>
                  </div>
                </section>
              )}
            </div>
          </article>
        </div>,
        document.body,
      )}
    </>
  );
}
