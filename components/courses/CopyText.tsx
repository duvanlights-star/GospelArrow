"use client";

import { useState } from "react";

type Props = { text: string; label: string };
export function CopyText(props: Props) {
  return <CopyControl key={props.text} {...props} />;
}

function CopyControl({ text, label }: Props) {
  const [result, setResult] = useState<"copied" | "manual" | "copying" | null>(null);
  async function copy() {
    if (result === "copying") return;
    setResult("copying");
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }
  return <div className="min-w-0 print:hidden">
    <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-current/40 px-4 py-2 text-start font-semibold text-[var(--teal)] hover:border-current"
      aria-disabled={result === "copying"} onClick={copy}>
      <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" className="size-5 shrink-0" aria-hidden="true">
        <rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>
      </svg>{label}
    </button>
    <p role="status" className="text-sm text-[var(--teal)]">
      {result === "copied" ? "Copied." : result === "manual" ? "Select and copy the text below." : ""}
    </p>
    {result === "manual" && <textarea readOnly rows={5} value={text} aria-label={label + " manually"}
      onFocus={event => event.currentTarget.select()} className="ga-control mt-2 w-full min-w-0 p-3" />}
  </div>;
}
