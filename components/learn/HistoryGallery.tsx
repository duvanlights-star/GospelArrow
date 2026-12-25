"use client";

import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HistoricalSource } from "@/components/learn/HistoricalSource";
import { ReferenceList } from "@/components/learn/ReferenceList";
import { StoryArtwork, newTestamentSlugs, oldTestamentSlugs } from "@/components/learn/StoryArtwork";
import { YouTubeEmbed } from "@/components/media/YouTubeEmbed";
import type { LearnPersonContent } from "@/lib/learn/content";
import { useDialogFocus } from "@/lib/use-dialog-focus";

// Keep references and the biography usable even if the full WEB text chunk
// is slow to arrive or fails after a deployment.
const ScriptureLinks = lazy(async () => {
  try {
    const { ScriptureLinks } = await import("@/components/learn/Scripture");
    return { default: ScriptureLinks };
  } catch {
    return { default: ReferenceList };
  }
});

type GalleryProps = {
  kind: "figures" | "messengers";
  people: LearnPersonContent[];
};

function StoryVideo({ person }: { person: LearnPersonContent }) {
  const [showPlayer, setShowPlayer] = useState(false);
  const { videoId, videoSource, videoTitle, videoTheme, theme, name } = person;
  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;
  return (
    <section className="border-t border-white/10 pt-6">
      <h3 className="text-xl font-bold">{videoTitle || videoTheme || theme}</h3>
      {videoSource && <p className="mt-1 text-sm text-[var(--text-secondary)]">{videoSource}</p>}
      <div className="my-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
        <button
          type="button"
          aria-expanded={showPlayer}
          className="min-h-11 rounded-lg border border-white/20 px-4 hover:bg-white/10"
          onClick={() => setShowPlayer(value => !value)}
        >
          {showPlayer ? "Close video" : "Load YouTube video"}
        </button>
        <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[var(--accent-hover)] hover:text-white">
          Open on YouTube <span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      {showPlayer && <YouTubeEmbed videoId={videoId} title={videoTitle || `Video about ${name}`} />}
    </section>
  );
}

function figureGroups(people: LearnPersonContent[]) {
  // Retain the published order within each group. Editors can also add people
  // without a built-in illustration or a known testament.
  return [
    { id: "old-testament", title: "Old Testament", people: people.filter(({ slug }) => oldTestamentSlugs.includes(slug)) },
    { id: "new-testament", title: "New Testament", people: people.filter(({ slug }) => newTestamentSlugs.includes(slug)) },
    { id: "more-figures", title: "More biblical figures", people: people.filter(({ slug }) => !oldTestamentSlugs.includes(slug) && !newTestamentSlugs.includes(slug)) },
  ].filter((group) => group.people.length > 0);
}

export function HistoryGallery({ kind, people }: GalleryProps) {
  const [selected, setSelected] = useState<LearnPersonContent | null>(null);
  const closeReader = useCallback(() => setSelected(null), []);
  const opener = useRef<HTMLButtonElement>(null);
  const dialogRef = useDialogFocus<HTMLDivElement>(Boolean(selected), closeReader, opener);

  if (!people.length) return <p role="status" className="ga-empty text-[var(--text-secondary)]">More stories are being prepared.</p>;

  const groups = kind === "figures" ? figureGroups(people) : [{ id: "messengers", title: "", people }];
  const scriptureHeading = kind === "figures" ? "Read the story in Scripture" : "Scripture for reflection";
  return (
    <>
      {groups.map((group, groupIndex) => (
        <div key={group.id} className={groupIndex ? "mt-10" : ""}>
          {group.title && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3">
              <h2 id={group.id} tabIndex={-1} className="ga-display scroll-mt-24 text-xl @sm:text-2xl @2xl:text-3xl">{group.title}</h2>
              <span aria-hidden="true" className="mx-2 hidden h-px flex-1 bg-white/10 @md:block" />
              {groups.map((other, index) => other.id !== group.id && (
                <a key={other.id} href={`#${other.id}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-hover)] hover:text-white hover:underline">
                  <span className="sr-only">Jump to </span>{other.title}
                  <span aria-hidden="true">{index > groupIndex ? "↓" : "↑"}</span>
                </a>
              ))}
            </div>
          )}
          <div className={`grid gap-5 @lg:grid-cols-2 @4xl:grid-cols-3 ${group.people.length > 6 ? "@6xl:grid-cols-4" : ""}`}>
            {group.people.map((person) => (
              <button
                key={person.slug}
                type="button"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setSelected(person);
                }}
                aria-haspopup="dialog"
                aria-label={`Read about ${person.name}`}
                aria-describedby={`summary-${person.slug}`}
                className="ga-lift group flex min-w-0 scroll-mt-24 scroll-mb-24 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)] text-left hover:border-[var(--accent)]/70"
              >
                <span className="relative block aspect-[2/1] w-full overflow-hidden bg-gradient-to-br from-[#4d6246] to-[#293323]">
                  <StoryArtwork slug={person.slug} src={person.image} />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                  <span className="ga-display absolute inset-x-5 bottom-4 text-2xl leading-tight text-white [overflow-wrap:anywhere]">{person.name}</span>
                </span>
                <span className="flex w-full flex-1 flex-col p-5 [overflow-wrap:anywhere]">
                  {person.dates && <span className="text-xs leading-5 font-semibold text-[var(--accent-hover)]">{person.dates}</span>}
                  <span id={`summary-${person.slug}`} className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{person.summary}</span>
                  <span className="mt-auto pt-5 text-sm font-bold text-white">
                    Read the story <span aria-hidden="true" className="ml-1 inline-block text-[var(--accent-hover)] transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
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
          <article className="max-h-[calc(100dvh-2rem)] w-full max-w-3xl scroll-pt-28 overflow-y-auto overscroll-contain sm:max-h-[calc(100dvh-3rem)] rounded-2xl border border-white/10 bg-[var(--bg-secondary)] shadow-2xl [overflow-wrap:anywhere]" onClick={(event) => event.stopPropagation()}>
            <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-[var(--bg-secondary)] py-3 pr-4 pl-5 sm:px-8">
              <h2 id="history-title" className="ga-display text-2xl text-[var(--cream)] sm:text-3xl">{selected.name}</h2>
              <button type="button" aria-label={`Close ${selected.name} biography`} onClick={closeReader} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M5 5l14 14m0-14L5 19" strokeLinecap="round" /></svg>
              </button>
            </header>
            <div className="relative aspect-[2/1] bg-[var(--bg-tertiary)]">
              <StoryArtwork slug={selected.slug} src={selected.image} />
            </div>
            <div className="space-y-7 p-5 sm:p-8">
              <div>
                <p className="text-sm font-semibold text-[var(--accent-hover)]">{selected.dates}</p>
                <h3 className="mt-1 text-xl font-bold">{selected.theme}</h3>
                {selected.mission && <p className="mt-3 font-serif text-xl leading-8 text-[var(--cream)]"><span className="sr-only">Mission. </span>{selected.mission}</p>}
              </div>
              {selected.scriptures.length > 0 && (
                <Suspense fallback={<ReferenceList level="h3" heading={scriptureHeading} references={selected.scriptures} />}>
                  <ScriptureLinks level="h3" heading={scriptureHeading} references={selected.scriptures} />
                </Suspense>
              )}
              <section className="space-y-4 border-t border-white/10 pt-6 leading-8 text-[var(--text-secondary)]">
                <h3 className="text-xl font-bold text-white">{selected.role || "Biography"}</h3>
                {[...selected.biography, ...selected.additions].map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </section>
              {kind === "messengers" && <HistoricalSource name={selected.name} />}
              <StoryVideo key={selected.slug} person={selected} />
            </div>
          </article>
        </div>,
        document.body,
      )}
    </>
  );
}
