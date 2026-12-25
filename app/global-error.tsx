"use client";

import { useEffect } from "react";
import { reportRenderingError } from "@/lib/monitoring/client-report";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => reportRenderingError(error, "global"), [error]);

  return <html lang="en"><body className="min-h-screen bg-[#0a0a0f] text-[#f0f0f5]"><main className="flex min-h-screen items-center justify-center p-6 text-center"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#e8c44a]">GospelArrow</p><h1 className="mt-3 text-2xl font-bold">GospelArrow needs a fresh start</h1><p className="mt-2 text-[#a0a0b0]">The page encountered an unexpected problem. Please try loading it again.</p><button type="button" onClick={retry} className="mt-6 rounded-lg bg-[#c9a227] px-4 py-2 font-semibold text-black">Try again</button></div></main></body></html>;
}
