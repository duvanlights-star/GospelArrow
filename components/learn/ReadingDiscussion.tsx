import Link from "next/link";
import { readingDiscussion } from "@/components/community/readingDiscussion";
import { discussionHref } from "@/lib/learn/discussion";
import type { LearnLessonContent } from "@/lib/learn/content";

export function ReadingDiscussion({ id, lesson }: { id: string; lesson?: LearnLessonContent }) {
  const prompt = readingDiscussion(id, lesson ? [lesson] : []);
  if (prompt.id !== id) return null;
  return (
    <section className="mt-7 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] px-5 pt-5 pb-3">
      <h2 className="text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase">Reflect together</h2>
      <p className="ga-reading-copy mt-2 font-serif text-xl leading-7 text-[var(--cream)]">{prompt.question}</p>
      <Link href={discussionHref(id)} className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline">
        Discuss in Fellowship Chat <span aria-hidden="true">→</span>
      </Link>
      <p className="mb-1 text-xs leading-5 text-[var(--text-secondary)]">Opening chat shares nothing. You choose what to send to the community.</p>
    </section>
  );
}
