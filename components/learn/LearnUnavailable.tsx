"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function LearnUnavailable({ message }: { message: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-glow)] px-4 py-2 text-sm leading-6">
      <p role="status">{pending ? "Trying again…" : message}</p>
      <button
        type="button"
        className="min-h-11 font-bold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
      >
        Try again
      </button>
    </div>
  );
}
