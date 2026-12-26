"use client";

import { useId, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { Audience } from "@/lib/leaders/resources";

type Document = { content: ReactNode; file: string; href: string };
const materials = [
  { audience: "leader", title: "Leader guide", description: "Preparation, timing and pastoral care" },
  { audience: "participant", title: "Participant handout", description: "Bible text, questions and reflection space" },
] as const;

export function ResourcePreview({ leader, participant }: Record<Audience, Document>) {
  const [active, setActive] = useState<Audience>("leader");
  const [printHelp, setPrintHelp] = useState(false);
  const id = useId();
  const documents = { leader, participant };

  function print(audience: Audience) {
    // The print dialog can take its snapshot before React's next paint.
    flushSync(() => { setActive(audience); setPrintHelp(false); });
    try {
      window.print();
    } catch {
      setPrintHelp(true);
    }
  }

  return (
    <>
      <div role="group" aria-label="Resource previews" className="my-5 grid gap-3 @2xl:grid-cols-2 print:hidden">
        {materials.map(({ audience, title, description }) => {
          const chosen = active === audience;
          const resource = documents[audience];
          return (
            <div key={audience} className={"flex min-w-0 flex-col rounded-xl border px-4 pb-1 " + (chosen
              ? "border-[var(--teal)]/70 bg-[var(--teal-glow)]" : "border-[var(--border-subtle)] bg-[var(--bg-secondary)]")}>
              <button type="button" aria-pressed={chosen} aria-controls={id + audience} aria-label={title}
                onClick={() => { setActive(audience); setPrintHelp(false); }}
                className="flex flex-1 items-start gap-3 py-3 text-left hover:text-[var(--cream)]">
                <span aria-hidden="true" className={"mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border " +
                  (chosen ? "border-[var(--teal)] text-[var(--teal)]" : "border-[var(--text-muted)]")}>
                  {chosen && <span className="size-2.5 rounded-full bg-current" />}
                </span>
                <span>
                  <strong className="block leading-6">{title}</strong>
                  <span className="mt-1 block text-sm leading-5 text-[var(--text-secondary)]">{description}</span>
                </span>
              </button>
              <div className="flex flex-wrap gap-x-4 border-t border-[var(--border-subtle)] text-sm text-[var(--accent-hover)]">
                <button type="button" aria-label={"Print " + title.toLowerCase()} onClick={() => print(audience)}
                  className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-4 shrink-0">
                    <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM16 11h2" />
                  </svg>
                  Print
                </button>
                <a download={resource.file} href={resource.href} aria-label={"Download " + title.toLowerCase() + " (TXT)"}
                  className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
                    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
                  </svg>
                  Download TXT
                </a>
              </div>
            </div>
          );
        })}
      </div>
      {printHelp && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)] print:hidden">Use your browser’s print command to print the selected resource.</p>}
      {materials.map(({ audience, title }) => (
        <section key={audience} data-resource={audience} id={id + audience} aria-label={title} hidden={active !== audience}>
          {documents[audience].content}
        </section>
      ))}
    </>
  );
}
