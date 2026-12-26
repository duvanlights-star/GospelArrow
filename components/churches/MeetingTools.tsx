"use client";

import { useRef, useState } from "react";
import type { MeetingKit } from "@/lib/churches/meeting-kit";

type Guest = Pick<MeetingKit["readings"][number], "name" | "language" | "dir">;

export function MeetingInvitation({ text, guest }: { text: string; guest: Guest }) {
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const preview = useRef<HTMLDetailsElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);

  async function copy() {
    if (status === "copying") return;
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("manual");
      if (preview.current) preview.current.open = true;
      message.current?.focus();
      message.current?.select();
    }
  }

  return (
    <section className="mt-5 border-t border-white/15 pt-4 print:hidden">
      <h3 className="ga-display text-xl text-[var(--cream)]">Invite the other group</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
        Share the invitation with a leader who welcomes it. It includes the guest guide and this meeting plan.
      </p>
      <details ref={preview} className="my-1">
        <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold text-[var(--accent-hover)]">
          Preview in <bdi lang={guest.language}>{guest.name}</bdi>
        </summary>
        <textarea readOnly value={text} ref={message} dir={guest.dir} lang={guest.language} rows={10}
          aria-label="Invitation text" className="ga-control w-full resize-y p-3 text-start text-base leading-6" />
      </details>
      <button type="button" aria-disabled={status === "copying"} onClick={() => void copy()}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/45 bg-[var(--teal-glow)] px-4 py-2 text-[var(--teal)] hover:border-current">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0">
          <rect x="8" y="8" width="13" height="13" rx="2" /><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2" />
        </svg>
        Copy invitation
      </button>
      <p role="status" className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">
        {status === "manual" ? "Copy the selected invitation manually. Nothing was sent." :
          status === "copied" ? "Invitation copied. Nothing was sent." :
          status === "copying" ? "Copying…" : "You choose whether to send it."}
      </p>
    </section>
  );
}

export function PrintMeeting() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 text-[var(--accent-hover)] underline-offset-4 hover:underline">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-5 shrink-0">
        <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM16 11h2" />
      </svg>
      Print meeting plan
    </button>
  );
}

type AgendaProps = {
  steps: MeetingKit["agenda"];
  guides: Pick<MeetingKit["readings"][number], "language" | "dir" | "name" | "question" | "practice" | "prayer">[];
};

export function MeetingAgenda({ steps, guides }: AgendaProps) {
  const [covered, setCovered] = useState<number[]>([]);
  return (
    <section aria-labelledby="agenda-title" className="min-w-0">
      <h3 id="agenda-title" className="ga-display text-2xl text-[var(--cream)]">45-minute agenda</h3>
      <div data-progress className="my-2 flex flex-wrap items-center justify-between gap-x-3 text-sm print:hidden">
        <span role="status" className="text-[var(--text-secondary)]">{covered.length} of {steps.length} covered · This page only</span>
        <button type="button" onClick={() => setCovered([])} disabled={!covered.length}
          className="min-h-11 text-[var(--accent-hover)] underline underline-offset-4 disabled:text-[var(--text-muted)] disabled:no-underline">Reset agenda</button>
      </div>
      <ol className="divide-y divide-white/15 border-y border-white/15">
        {steps.map(step => (
          <li key={step.start} className="py-4">
            <label className="flex min-h-11 cursor-pointer items-start gap-3">
              <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--teal)] print:hidden"
                checked={covered.includes(step.start)}
                onChange={event => {
                  const checked = event.currentTarget.checked;
                  setCovered(previous => checked ? [...previous, step.start] : previous.filter(start => start !== step.start));
                }} />
              <span>
                <span className="block text-xs font-bold tracking-wider text-[var(--teal)] tabular-nums">{step.start}–{step.end} min</span>
                <strong className="mt-1 block text-lg leading-6">{step.title}</strong>
              </span>
            </label>
            <p className="mt-2 leading-7 text-[var(--text-secondary)]">{step.task}</p>
            {"prompt" in step && (
              <div className="mt-4 space-y-3 rounded-xl bg-[var(--bg-secondary)] p-4">
                {guides.map(guide => (
                  <div key={guide.language} lang={guide.language} dir={guide.dir}>
                    <p className="text-xs font-semibold text-[var(--accent-hover)]">{guide.name}</p>
                    <p className="mt-1 leading-7 text-[var(--cream)]">{guide[step.prompt]}</p>
                  </div>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
