"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[GospelArrow] route rendering error", { message: error.message, digest: error.digest });
    void fetch("/api/client-errors", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: error.message, digest: error.digest, path: window.location.pathname, stack: error.stack }),
      keepalive: true,
    }).catch(() => undefined);
  }, [error]);

  return <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-6 text-center"><div><h1 className="text-2xl font-bold">Something went wrong</h1><p className="mt-2 text-[var(--text-secondary)]">Please try loading this page again.</p><button type="button" onClick={() => reset()} className="mt-6 rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-black">Try again</button></div></div>;
}
