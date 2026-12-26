"use client";

export function PrintWeek() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-bold text-[var(--cream)] hover:border-current">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-5">
        <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm10-3h2" />
      </svg>
      Print this week
    </button>
  );
}
