"use client";

import { useId, useState } from "react";
import type { ResponseOption } from "@/lib/leadership/track";

export function CaseExercise({ options }: { options: ResponseOption[] }) {
  const [choice, setChoice] = useState<number | null>(null);
  const noteId = useId();
  const note = choice === null ? null : options[choice];

  return (
    <div className="mt-3">
      <p className="text-sm leading-6 text-[var(--text-secondary)]">
        Try each response to see a coaching note below. Your choice isn’t saved.
      </p>
      <div role="group" aria-label="Possible responses" className="mt-3 space-y-2.5">
        {options.map((option, index) => (
          <button type="button" key={option.action} aria-pressed={choice === index} aria-controls={noteId}
            onClick={() => setChoice(choice === index ? null : index)}
            className="group flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 text-start leading-6 hover:border-[var(--teal)] aria-pressed:border-[var(--teal)] aria-pressed:bg-[var(--teal-glow)] @md:p-4">
            <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--teal)] text-xs font-bold text-[var(--teal)] group-aria-pressed:bg-[var(--teal)] group-aria-pressed:text-[var(--bg-primary)]">
              {choice === index ? "✓" : index + 1}
            </span>
            <span>{option.action}</span>
          </button>
        ))}
      </div>
      <div id={noteId} role="status" aria-atomic="true">
        {note && (
          <div className="mt-4 rounded-e-xl border-s-2 border-[var(--teal)] bg-[var(--teal-glow)] p-4">
            <p className="font-bold text-[var(--teal)]">Coaching note</p>
            <p className="mt-1 leading-7">{note.feedback}</p>
            <p className="mt-3 text-sm font-bold text-[var(--teal)]">Try saying</p>
            <p className="mt-1 font-serif text-lg leading-7 text-[var(--cream)]">“{note.words}”</p>
          </div>
        )}
      </div>
    </div>
  );
}
