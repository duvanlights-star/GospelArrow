"use client";

import { useEffect } from "react";
import { reportRenderingError } from "@/lib/monitoring/client-report";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => reportRenderingError(error, "page"), [error]);

  return <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-6 text-center"><div><h1 className="text-2xl font-bold">Something went wrong</h1><p className="mt-2 text-[var(--text-secondary)]">Please try loading this page again.</p><button type="button" onClick={retry} className="mt-6 rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-black">Try again</button></div></div>;
}
