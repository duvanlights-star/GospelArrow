import { PencilIcon, TrashIcon } from "@/components/ui/Icons";
import type { Entry, Prayer } from "@/lib/journal/entries";

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "full" });
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#29492f] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#183320] disabled:opacity-60";
const quiet = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold underline-offset-4 hover:underline disabled:opacity-60";

function PaperDate({ date }: { date?: string }) {
  return <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#40503a]/20 pb-3">
    <p className="text-sm font-medium text-[#526345]">{longDate.format(date ? new Date(date) : new Date())}</p>
    <svg aria-hidden="true" viewBox="0 0 64 34" className="h-8 w-14 shrink-0 text-[#738155]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 30C22 23 38 20 57 4M20 24Q7 24 6 13q10 0 14 11Zm12-4Q19 36 11 30q6-8 21-10Zm0-1Q19 12 23 4q10 4 9 15Zm10-6q1-10 9-11 0 8-9 11Zm0 1q14-4 18 2-9 6-18-2Z" />
    </svg>
  </div>;
}

type EditorProps = {
  prayer: Prayer;
  original: Entry | null;
  guest: boolean;
  dirty: boolean;
  busy: boolean;
  conflict: boolean;
  onChange: (value: Prayer) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

export function PrayerEditor({ prayer, original, guest, dirty, busy, conflict, onChange, onSubmit, onCancel }: EditorProps) {
  const valid = prayer.title.trim() && prayer.body.trim();
  return (
    <form autoComplete="off" onSubmit={event => { event.preventDefault(); onSubmit(); }}>
      <PaperDate date={original?.created_at} />
      <h2 className="ga-display text-3xl">{original ? "Edit prayer" : "New prayer"}</h2>
      <fieldset disabled={busy} className="mt-5 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <label className="text-sm font-bold" htmlFor="prayer-title">Title</label>
          <span id="prayer-title-limit" className="text-xs tabular-nums text-[#4c5a43]">{prayer.title.length} / 100</span>
        </div>
        <input id="prayer-title" value={prayer.title} onChange={event => onChange({ ...prayer, title: event.target.value })}
          maxLength={100} required autoComplete="off" spellCheck={false} autoCorrect="off" aria-describedby="prayer-title-limit"
          placeholder="A few words to remember it by" className="mt-1.5 min-h-12 w-full rounded-lg border border-[#44583c]/35 bg-white/40 px-3 py-2 placeholder:text-[#636b5b]" />
        <div className="mt-5 flex items-center justify-between gap-3">
          <label htmlFor="prayer-body" className="text-sm font-bold">Your prayer</label>
          <span id="prayer-limit" className="text-xs tabular-nums text-[#4c5a43]">{prayer.body.length} / 4000</span>
        </div>
        <textarea id="prayer-body" rows={6} value={prayer.body} onChange={event => onChange({ ...prayer, body: event.target.value })}
          required maxLength={4000} autoComplete="off" spellCheck={false} autoCorrect="off" aria-describedby="prayer-limit"
          placeholder="God, today I want to talk to you about…"
          className="mt-2 block min-h-48 w-full resize-y scroll-mb-28 bg-transparent px-1 placeholder:text-[#616953]"
          style={{ fontFamily: "Georgia, serif", fontSize: "1.125rem", lineHeight: "2rem",
            backgroundImage: "repeating-linear-gradient(transparent 0, transparent calc(2rem - 1px), #53673c38 calc(2rem - 1px), #53673c38 2rem)" }} />
        <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5 shrink-0 accent-[#29492f]" checked={prayer.answered}
            onChange={event => onChange({ ...prayer, answered: event.target.checked })} />
          Mark as answered
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="submit" className={primary} disabled={!valid || (!dirty && !conflict)}>
            {busy ? "Saving…" : conflict ? "Save as a new prayer" : original ? "Save changes" : guest ? "Keep for this visit" : "Save prayer"}
          </button>
          {(original || dirty) && <button type="button" className={quiet} onClick={onCancel}>{original ? "Cancel" : "Clear draft"}</button>}
        </div>
        {guest && <p className="mt-3 text-xs leading-5 text-[#4c5a43]">This temporary journal clears when you leave, refresh or sign in.</p>}
      </fieldset>
    </form>
  );
}

type ReaderProps = {
  entry: Entry;
  busy: boolean;
  edit: () => void;
  toggle: () => void;
  remove: () => void;
};

export function PrayerReader({ entry, busy, edit, toggle, remove }: ReaderProps) {
  return (
    <article>
      <PaperDate date={entry.created_at} />
      <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#425c3b] uppercase">
        <span aria-hidden="true">{entry.answered ? "✓" : "○"}</span> {entry.answered ? "Answered" : "Ongoing"}
      </div>
      <div translate="no" className="[overflow-wrap:anywhere]">
        <h2 className="ga-display mt-2 text-3xl" dir="auto">{entry.title}</h2>
        <p className="mt-5 font-serif text-xl leading-9 whitespace-pre-wrap" dir="auto">{entry.body}</p>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-1 border-t border-[#40503a]/20 pt-4">
        <button type="button" className={primary} onClick={toggle} disabled={busy}>{entry.answered ? "Mark as ongoing" : "Mark as answered"}</button>
        <button type="button" className={quiet} onClick={edit} disabled={busy}><PencilIcon /> Edit</button>
        <button type="button" className={quiet + " text-[#8b332c]"} onClick={remove} disabled={busy}><TrashIcon /> Delete</button>
      </div>
    </article>
  );
}
