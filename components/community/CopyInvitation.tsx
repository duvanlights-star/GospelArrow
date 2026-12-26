"use client";

import { useEffect, useState } from "react";
import { copyInvitation, invitationPath } from "@/lib/community/invitations";

type Props = { path: string; label: string };

export function CopyInvitation({ path, label }: Props) {
  const destination = invitationPath(path);
  return destination && <CopyButton key={destination} path={destination} label={label} />;
}

function CopyButton({ path, label }: Props) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const result = await copyInvitation(path, window.location.origin, link => navigator.clipboard.writeText(link));
    if (!result) return;
    setCopied(result.copied);
    setManual(result.manual);
  }

  return (
    <div className="flex min-w-0 max-w-full flex-col items-start gap-1">
      <button type="button" onClick={() => void copy()} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-current/25 px-3 py-2 text-sm font-semibold transition hover:border-current">
        <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          {copied ? <path d="m5 12 4 4L19 6" /> : <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2" />}
        </svg>
        {copied ? "Link copied" : label}
      </button>
      <span role="status" className={manual ? "text-xs leading-5" : "sr-only"}>
        {manual ? "Copy the link below to share it." : copied ? "Link copied." : ""}
      </span>
      {manual && <input aria-label="Public invitation link" readOnly value={manual} onFocus={event => event.currentTarget.select()}
        className="w-64 max-w-full rounded-lg border border-current/25 bg-transparent px-3 py-2 text-sm" />}
    </div>
  );
}
