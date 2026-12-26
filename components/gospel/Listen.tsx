"use client";

import { useEffect, useId, useRef, useState } from "react";
import { connectSpeech, listenLabels, type ListenLocale, type ListenState, type Player } from "@/lib/gospel/listen";

export function Listen({ locale, paragraphs }: { locale: ListenLocale; paragraphs: readonly string[] }) {
  const text = paragraphs.join("\n").trim();
  return text ? <Reader key={locale} locale={locale} text={text} /> : null;
}

function Reader({ locale, text }: { locale: ListenLocale; text: string }) {
  const [state, setState] = useState<ListenState>("checking");
  const player = useRef<Player | null>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const statusId = useId();
  const copy = listenLabels[locale];
  const playing = state === "playing";
  const paused = state === "paused";
  const disabled = state === "checking" || state === "unsupported" || state === "missing";

  useEffect(() => {
    const speech = connectSpeech(locale, text, setState);
    player.current = speech;
    return () => {
      player.current = null;
      speech?.dispose();
    };
  }, [locale, text]);

  return (
    <div role="group" aria-label={copy.listen} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}
      className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-start print:hidden">
      <div className="flex flex-wrap gap-2">
        <button ref={primary} type="button" disabled={disabled} aria-describedby={statusId} onClick={() => player.current?.toggle()}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/45 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] enabled:hover:border-[var(--teal)] enabled:hover:text-white disabled:cursor-not-allowed disabled:border-white/15 disabled:bg-white/5 disabled:text-[var(--text-secondary)]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" className="size-5 shrink-0">
            {playing ? <path d="M8 5v14M16 5v14" strokeWidth="3" /> : paused ? <path d="m7 4 12 8-12 8Z" fill="currentColor" />
              : <path d="M3 9h4l5-4v14l-5-4H3ZM16 9a4.5 4.5 0 0 1 0 6m3-9a9 9 0 0 1 0 12" />}
          </svg>
          {playing ? copy.pause : paused ? copy.resume : copy.listen}
        </button>
        {(playing || paused) && (
          <button type="button" onClick={() => {
            player.current?.stop();
            primary.current?.focus({ preventScroll: true });
          }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-semibold hover:border-white/50">
            <span aria-hidden="true" className="size-3 rounded-sm bg-current" />
            {copy.stop}
          </button>
        )}
      </div>
      <p id={statusId} role="status" aria-atomic="true" className="min-w-0 flex-[1_1_13rem] text-sm leading-6 text-[var(--text-secondary)]">
        {copy[state]}
      </p>
    </div>
  );
}
