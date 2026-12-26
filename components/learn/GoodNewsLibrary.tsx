import Link from "next/link";
import { ReadingCheck, ReadingCompletion, ReadingControls, ReadingProgress } from "@/components/learn/ReadingControls";
import { ReadingDiscussion } from "@/components/learn/ReadingDiscussion";
import { FeaturedScripture, ScriptureLinks } from "@/components/learn/Scripture";
import type { LearnLessonContent } from "@/lib/learn/content";

type LibraryProps = { lessons: LearnLessonContent[]; lessonSlug?: string };

function ChapterIndex({ lessons, current }: { lessons: LearnLessonContent[]; current: string }) {
  return (
    <nav id="chapters" tabIndex={-1} aria-label="Good News chapters" className="scroll-mt-24 self-start rounded-sm @4xl:sticky @4xl:top-24 @4xl:col-start-2 @4xl:row-start-1">
      <p className="mb-3 text-xs font-bold tracking-[0.14em] text-[var(--text-secondary)] uppercase">Chapters</p>
      <ol className="grid grid-cols-2 @sm:grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-1 @4xl:grid-cols-1 @4xl:p-2">
        {lessons.map((lesson, index) => (
          <li key={lesson.slug}>
            <Link
              href={{ pathname: "/learn", query: { lesson: lesson.slug } }}
              aria-current={lesson.slug === current ? "page" : undefined}
              className="flex h-full min-h-11 items-center justify-center gap-2 rounded-lg px-1 py-2 text-center text-xs leading-5 font-semibold text-balance text-[var(--text-secondary)] transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)] @sm:text-sm @4xl:justify-start @4xl:gap-3 @4xl:px-3 @4xl:text-left"
            >
              <span aria-hidden="true" className="hidden text-xs font-medium tabular-nums opacity-80 @lg:inline">{String(index + 1).padStart(2, "0")}</span>
              <span>{lesson.label}</span>
              <ReadingCheck id={`lesson:${lesson.slug}`} />
            </Link>
          </li>
        ))}
      </ol>
      <div className="mt-3 px-1">
        <ReadingProgress ids={lessons.map(lesson => `lesson:${lesson.slug}`)} label="The Good News" unit="chapter" />
      </div>
    </nav>
  );
}

function ChapterLink({ chapter, direction }: { chapter: LearnLessonContent; direction: "prev" | "next" }) {
  const next = direction === "next";
  return (
    <Link
      href={{ pathname: "/learn", query: { lesson: chapter.slug }, hash: "lesson" }}
      rel={direction}
      className={`group flex min-h-12 flex-col gap-1 py-2 ${next ? "ml-auto text-right" : ""}`}
    >
      <span className="text-xs font-medium text-[var(--text-muted)]">
        {!next && <span aria-hidden="true">← </span>}
        {next ? "Next chapter" : "Previous chapter"}
        {next && <span aria-hidden="true"> →</span>}
      </span>
      <span className="font-semibold text-[var(--accent-hover)] group-hover:underline">{chapter.label}</span>
    </Link>
  );
}

export function GoodNewsLibrary({ lessons, lessonSlug }: LibraryProps) {
  const index = Math.max(0, lessons.findIndex((lesson) => lesson.slug === (lessonSlug ?? "gospel")));
  const chapter = lessons[index];
  if (!chapter) {
    return (
      <section className="ga-empty">
        <h1 className="ga-display text-3xl text-[var(--cream)]">The Good News</h1>
        <p role="status" className="mt-2 text-[var(--text-secondary)]">Lessons are being prepared.</p>
      </section>
    );
  }

  const [reading, ...related] = chapter.scripture;
  const readingId = `lesson:${chapter.slug}`;
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <div className="grid gap-6 [overflow-wrap:anywhere] @4xl:grid-cols-[minmax(0,1fr)_16rem] @4xl:gap-10 @5xl:gap-16">
      <article key={chapter.slug} className="min-w-0 @4xl:col-start-1 @4xl:row-start-1">
        <header>
          {lessonSlug && lessonSlug !== chapter.slug && (
            <p role="status" className="mb-4 text-sm text-[var(--text-secondary)]">That chapter is unavailable. Showing the first chapter instead.</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            {chapter.kicker && <p className="text-xs font-bold tracking-[0.15em] text-[var(--accent)] uppercase">{chapter.kicker}</p>}
            <a href="#chapters" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--teal)] underline underline-offset-4 @4xl:hidden">All chapters ↓</a>
          </div>
          <h1 className="ga-display mt-2 text-[2rem] leading-[1.12] text-[var(--cream)] @lg:text-[2.75rem] @5xl:text-5xl">{chapter.title}</h1>
          <ReadingControls id={readingId} />
          <p className="ga-reading-copy mt-4 text-base leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8">{chapter.introduction}</p>
        </header>

        {reading && <div className="mt-6"><FeaturedScripture reference={reading} /></div>}

        <div className="mt-8 space-y-8 @lg:mt-10 @lg:space-y-10">
          {chapter.sections.map((section, sectionIndex) => (
            <section key={sectionIndex}>
              <h2 className="text-xl leading-snug font-bold tracking-tight @lg:text-2xl">{section.heading}</h2>
              <div className="mt-3 space-y-4 leading-7 text-[var(--text-secondary)] @lg:text-[1.0625rem] @lg:leading-8">
                {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex} className="ga-reading-copy">{paragraph}</p>)}
              </div>
            </section>
          ))}

          {chapter.reflection && (
            <section className="border-l-2 border-[var(--accent)] pl-5">
              <h2 className="text-xs font-bold tracking-[0.15em] text-[var(--accent)] uppercase">For reflection</h2>
              <p className="ga-reading-copy mt-2 font-serif text-xl leading-8 text-[var(--cream)] @lg:text-2xl">{chapter.reflection}</p>
            </section>
          )}
          {chapter.prayer && (
            <section>
              <h2 className="text-xl font-bold tracking-tight">A prayer</h2>
              <p className="ga-reading-copy mt-2 leading-7 text-[var(--text-secondary)] @lg:text-[1.0625rem] @lg:leading-8">{chapter.prayer}</p>
            </section>
          )}
          <ReadingCompletion id={readingId} />
          <ReadingDiscussion id={readingId} lesson={chapter} />
          {related.length > 0 && <ScriptureLinks references={related} />}
        </div>

        {(previous || next) && (
          <nav aria-label="Previous and next chapters" className="mt-9 flex justify-between gap-5 border-t border-white/15 pt-4">
            {previous && <ChapterLink chapter={previous} direction="prev" />}
            {next && <ChapterLink chapter={next} direction="next" />}
          </nav>
        )}
      </article>
      <ChapterIndex lessons={lessons} current={chapter.slug} />
    </div>
  );
}
