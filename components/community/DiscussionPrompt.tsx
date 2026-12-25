import Link from "next/link";
import type { ReadingDiscussion } from "@/lib/learn/discussion";

type Props = {
  discussion: ReadingDiscussion;
  onUse?: () => void;
  hasDraft: boolean;
  sending: boolean;
};

export function DiscussionPrompt({ discussion, onUse, hasDraft, sending }: Props) {
  const { title, passage, question, href, context } = discussion;
  return (
    <aside aria-labelledby="discussion-heading" className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/[0.065] px-5 py-4 sm:px-6">
      <div className="min-w-0 flex-[1_1_23rem] [overflow-wrap:anywhere]">
        {context === "unavailable" && <p role="status" className="mb-2 text-sm text-[var(--text-secondary)]">That reading is unavailable. You can explore today’s question instead.</p>}
        <h2 id="discussion-heading" className="text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase">
          {context === "selected" ? "A question for Fellowship Chat" : "Today’s question"}
        </h2>
        <p id="discussion-question" className="mt-2 max-w-2xl font-serif text-xl leading-7 text-[var(--cream)] sm:text-2xl sm:leading-8">{question}</p>
        <Link href={href} className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline">
          <span>Read {passage} <span className="font-normal text-[var(--text-secondary)]">· {title}</span></span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      {onUse && (
        <div className="flex flex-wrap items-center gap-3 sm:max-w-44 sm:gap-2">
          <button
            type="button"
            aria-controls="fellowship-message"
            aria-describedby="discussion-question discussion-help"
            disabled={hasDraft || sending}
            onClick={onUse}
            className="min-h-11 rounded-lg border border-[var(--accent)]/50 px-4 py-2 text-sm font-semibold text-[var(--accent-hover)] hover:bg-[var(--accent-glow)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Use question
          </button>
          <p id="discussion-help" className="max-w-48 text-xs leading-5 text-[var(--text-secondary)]">
            {hasDraft ? "Available when the message box is empty." : "Add it to your draft to edit before sending."}
          </p>
        </div>
      )}
    </aside>
  );
}
