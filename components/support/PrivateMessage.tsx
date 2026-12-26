"use client";

import { useState } from "react";

export function PrivateMessage({ message }: { message: string }) {
  const [status, setStatus] = useState<"ready" | "copying" | "copied" | "manual">("ready");
  async function copy() {
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(message);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <section aria-labelledby="message-title" className="ga-surface min-w-0 rounded-2xl p-4 @lg:p-6">
      <h3 id="message-title" className="ga-display text-2xl text-[var(--cream)]">Private message</h3>
      <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Copy these words to adapt privately for someone you trust. Nothing is sent here.</p>
      <p className="my-4 select-all border-s-2 border-[var(--teal)] ps-4 font-serif text-lg leading-7 text-[var(--cream)]">{message}</p>
      <button type="button" onClick={copy} disabled={status === "copying"}
        className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--bg-primary)] hover:bg-[var(--accent-hover)] disabled:cursor-wait">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5 shrink-0">
          <rect x="7" y="7" width="10" height="11" rx="2" /><path d="M4 13H3V2h10v2" strokeLinejoin="round" />
        </svg>
        Copy message
      </button>
      <p role="status" className="text-sm leading-6 text-[var(--teal)] not-empty:mt-3">
        {status === "copied" && "Message copied. Share it only if you choose."}
        {status === "manual" && "Automatic copying is unavailable. Select the text below and choose Copy."}
      </p>
      {status === "manual" && (
        <textarea readOnly value={message} rows={5} aria-label="Message to copy manually"
          onFocus={event => event.currentTarget.select()} className="ga-control mt-2 w-full p-3 leading-6" />
      )}
    </section>
  );
}
