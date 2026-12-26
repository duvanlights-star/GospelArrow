"use client";

import Link from "next/link";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { outreachActions, outreachId } from "@/lib/community/outreach";

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const toggle = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold aria-disabled:cursor-wait disabled:opacity-60";

export function OutreachStatus({ slug }: { slug: string }) {
  const { state, ready } = useReading();
  const id = outreachId(slug);
  const status = [state.saved.includes(id) && "Saved", state.completed.includes(id) && "Done"].filter(Boolean);
  if (!ready || !status.length) return null;
  return <span className="text-xs font-semibold text-[var(--teal)]">{status.join(" · ")}</span>;
}

export function OutreachControls({ slug }: { slug: string }) {
  const { state, ready, scope, busy, toggleSaved, toggleCompleted } = useReading();
  const id = outreachId(slug);
  const saved = ready && state.saved.includes(id);
  const done = ready && state.completed.includes(id);
  return (
    <div>
      <div role="group" aria-label="My library" className="flex flex-wrap gap-2">
        <button type="button" className={toggle + " border-[var(--accent)]/50 bg-[var(--accent-glow)] text-[var(--accent-hover)] hover:border-current"}
          aria-pressed={saved} disabled={!ready} aria-disabled={!ready || busy} onClick={() => { if (!busy) toggleSaved(id); }}>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill={saved ? "currentColor" : "none"} className="size-4 shrink-0">
            <path d="M4.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 15.5 4v13.5L10 14l-5.5 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          {saved ? <>Saved <span className="border-l border-current/30 pl-2 underline">Remove</span></> : "Save action"}
        </button>
        <button type="button" className={toggle + " border-[var(--teal)]/40 bg-[var(--teal-glow)] text-[var(--teal)] hover:border-current"}
          aria-pressed={done} disabled={!ready} aria-disabled={!ready || busy} onClick={() => { if (!busy) toggleCompleted(id); }}>
          {done ? <><span aria-hidden="true">✓</span> Done <span className="border-l border-current/30 pl-2 underline">Undo</span></> :
            <><span aria-hidden="true" className="size-4 rounded-full border border-current" /> Mark done</>}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-2 text-xs leading-5 text-[var(--text-secondary)]">
        <ReadingStatus announce />
        {ready && scope === "guest" && <span>Other guests using this browser can see your choices.</span>}
        {ready && scope === "account" && <span>Only you can see these choices in My library.</span>}
      </div>
    </div>
  );
}

export function OutreachLibrary() {
  const { state, ready, busy, toggleSaved, toggleCompleted } = useReading();
  const actions = outreachActions.filter(({ slug }) => {
    const id = outreachId(slug);
    return state.saved.includes(id) || state.completed.includes(id);
  });
  if (!ready) return null;
  return (
    <section className="border-t border-white/10 pt-5">
      <h2 className="ga-display text-2xl text-[var(--cream)]">Community outreach</h2>
      {actions.length ? (
        <ul className="mt-1 divide-y divide-white/10">
          {actions.map(({ slug, title }) => {
            const id = outreachId(slug);
            return (
              <li key={slug} className="flex flex-wrap items-center gap-x-4 py-2">
                <Link prefetch={false} href={{ pathname: "/community/outreach", query: { action: slug } }}
                  className="flex min-h-11 min-w-0 flex-1 basis-44 flex-col justify-center font-semibold hover:text-[var(--accent-hover)]">
                  <OutreachStatus slug={slug} />
                  {title}
                </Link>
                {state.saved.includes(id) && (
                  <button type="button" className={link} disabled={busy} onClick={() => toggleSaved(id)}>
                    Remove<span className="sr-only"> {title} from saved actions</span>
                  </button>
                )}
                {state.completed.includes(id) && (
                  <button type="button" className={link} disabled={busy} onClick={() => toggleCompleted(id)}>
                    Undo<span className="sr-only"> completion of {title}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Save an action for later or mark it done to find it here.</p>}
      <Link href={{ pathname: "/community/outreach" }} className={link}>Browse all actions <span aria-hidden="true">→</span></Link>
    </section>
  );
}
