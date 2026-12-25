import type { ComponentType } from "react";
import { scriptureHref } from "@/lib/learn/scripture";

export function PassageLink({ reference }: { reference: string }) {
  return (
    <a
      href={scriptureHref(reference)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-[var(--accent-hover)] underline decoration-[var(--accent)]/40 underline-offset-4 transition hover:text-white hover:decoration-white"
    >
      <span className="[overflow-wrap:anywhere]">{reference} on Bible Gateway</span>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-3.5 w-3.5 shrink-0">
        <path d="M4 12 12 4M4.5 4H12v7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only"> World English Bible (opens in a new tab)</span>
    </a>
  );
}

export type ReferenceListProps = { references: string[]; heading?: string; level?: "h2" | "h3" };

export function ReferenceList({
  references, heading = "Further reading", level = "h2", Passage = PassageLink,
}: ReferenceListProps & { Passage?: ComponentType<{ reference: string }> }) {
  const Heading = level;
  const passages = [...new Set(references.map((ref) => ref.trim()).filter(Boolean))];
  if (!passages.length) return null;
  return (
    <section>
      <Heading className="text-lg font-bold text-[var(--text-primary)]">{heading}</Heading>
      <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
        {passages.map((ref) => <li key={ref}><Passage reference={ref} /></li>)}
      </ul>
    </section>
  );
}
