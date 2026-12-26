import Link from "next/link";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { starters, type Starter } from "@/lib/community/conversation";
import type { ReadingDiscussion } from "@/lib/learn/discussion";

type Props = {
  discussion: ReadingDiscussion;
  choice: Starter;
  onChoice: (choice: Starter) => void;
  question: string;
  invitation: string;
  onUse?: () => void;
  hasDraft: boolean;
  sending: boolean;
};

export function DiscussionPrompt({ discussion, choice, onChoice, question, invitation, onUse, hasDraft, sending }: Props) {
  const { title, passage, href, context } = discussion;
  const reading = choice === "reading";
  const daily = reading && context !== "selected";
  return (
    <aside aria-labelledby="discussion-heading" className="mb-4 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent)]/[0.065] px-4 py-3 sm:px-6 sm:py-4">
      {reading && context === "unavailable" && <p role="status" className="mb-2 text-sm text-[var(--text-secondary)]">That reading is unavailable. You can explore today’s question instead.</p>}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 id="discussion-heading" className="text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase">
          {daily ? "Today’s question" : "A question for Fellowship Chat"}
        </h2>
        <div role="group" aria-label="Choose a conversation starter" className="-mx-1.5 flex flex-wrap items-center gap-x-1">
          {starters.map(item => (
            <button type="button" key={item.id} aria-pressed={choice === item.id} aria-controls="discussion-question"
              onClick={() => onChoice(item.id)} className="group min-h-11 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-white sm:text-sm">
              <span className="rounded-full px-1.5 py-1.5 group-aria-pressed:bg-[var(--accent)] group-aria-pressed:text-[#201b0c] sm:px-3">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <p id="discussion-question" aria-live="polite" className="mt-1 max-w-3xl text-xl leading-7 text-[var(--cream)] [overflow-wrap:anywhere] font-serif sm:text-2xl sm:leading-8">{question}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {reading ? (
          <Link href={href} className="inline-flex min-h-11 min-w-0 flex-[1_1_18rem] items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline">
            <span className="[overflow-wrap:anywhere]">Read {passage} <span className="font-normal text-[var(--text-secondary)]">· {title}</span></span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <p className="flex-[1_1_18rem] text-sm leading-6 text-[var(--text-secondary)]">Invite a friend to think about this question with you.</p>
        )}
        <div className="flex min-w-0 max-w-full flex-wrap gap-2">
          {onUse && (
            <button type="button" aria-controls="fellowship-message" aria-describedby="discussion-question discussion-help"
              disabled={hasDraft || sending} onClick={onUse}
              className="min-h-11 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-bold text-[#201b0c] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60">
              Use question
            </button>
          )}
          <CopyInvitation path={invitation} label="Copy invite link" />
        </div>
      </div>
      {onUse && (
        <p id="discussion-help" className="mt-1 text-xs leading-5 text-[var(--text-secondary)] sm:text-right">
          {hasDraft ? "Your draft stays as you wrote it. Clear it to use another question." : "Use question adds it to your draft for you to edit."}
        </p>
      )}
    </aside>
  );
}
