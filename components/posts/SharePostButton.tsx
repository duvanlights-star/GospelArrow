"use client";

import { useState } from "react";

export function SharePostButton() {
  const [message, setMessage] = useState("");

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        setMessage("Shared");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      } else {
        setMessage("Copy the page URL to share it");
      }
    } catch {
      setMessage("");
    }
    window.setTimeout(() => setMessage(""), 2200);
  }

  return <span className="relative inline-flex"><button type="button" onClick={() => void share()} aria-label="Share this post" title="Share this post" className="inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-white/10 px-2.5 text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-white"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current"><path d="m14 5-1.4 1.4L15.2 9H8a5 5 0 0 0-5 5v1h2v-1a3 3 0 0 1 3-3h7.2l-2.6 2.6L14 15l5-5-5-5Z" /></svg></button>{message && <span role="status" className="absolute right-0 top-11 z-30 whitespace-nowrap rounded-lg border border-white/10 bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-secondary)] shadow-lg">{message}</span>}</span>;
}
