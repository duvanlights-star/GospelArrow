import { useEffect, useRef } from "react";
import type { Entry } from "@/lib/journal/entries";

export type Confirmation =
  | { kind: "delete"; entry: Entry }
  | { kind: "discard"; next: Entry | null }
  | { kind: "leave"; href: string; temporary: boolean };

export function JournalConfirmation({ choice, cancel, confirm }: {
  choice: Confirmation; cancel: () => void; confirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const [title, detail, action] = choice.kind === "delete"
    ? ["Delete this prayer?", "This removes the entry from your journal. You can’t undo this.", "Delete prayer"]
    : choice.kind === "discard"
      ? ["Discard your changes?", "The words you haven’t saved will be lost.", "Discard changes"]
      : ["Leave your journal?", choice.temporary
        ? "Leaving this page clears your temporary journal and any draft. Signing in won’t transfer these prayers."
        : "Your latest changes may be lost if you leave now.", "Leave journal"];
  return (
    <dialog ref={dialog} onCancel={cancel} aria-labelledby="journal-confirm-title" aria-describedby="journal-confirm-detail"
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border border-white/15 bg-[var(--bg-secondary)] p-6 text-white shadow-2xl backdrop:bg-black/70">
      <h2 id="journal-confirm-title" className="ga-display text-2xl text-[var(--cream)]">{title}</h2>
      <p id="journal-confirm-detail" className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">{detail}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={cancel} className="min-h-11 rounded-xl border border-white/25 px-4 py-2 font-semibold hover:border-white">Cancel</button>
        <button type="button" onClick={confirm} className="min-h-11 rounded-xl bg-[var(--coral)] px-4 py-2 font-bold text-black hover:brightness-110">{action}</button>
      </div>
    </dialog>
  );
}
