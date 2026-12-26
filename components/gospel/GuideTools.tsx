"use client";

import { useLayoutEffect, useState } from "react";
import type { studyPath } from "@/lib/discipleship/paths";
import { copyGuide, languages, type GuideLanguage } from "@/lib/gospel/languages";

export function GuideTools({ locale, url, sessionPath }: { locale: GuideLanguage; url: string; sessionPath?: ReturnType<typeof studyPath> }) {
  const ui = languages[locale];
  const [status, setStatus] = useState<"copied" | "manual" | null>(null);

  // The shared layout is English. The server-rendered guide also sets lang and dir
  // on its outermost element so it reads correctly before hydration or without JS.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const { lang, dir } = root;
    root.lang = locale;
    root.dir = ui.dir;
    return () => {
      root.lang = lang;
      if (dir) root.dir = dir;
      else root.removeAttribute("dir");
    };
  }, [locale, ui.dir]);

  async function copy() {
    setStatus(await copyGuide(locale, url, navigator, sessionPath));
  }

  return <>
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5 shrink-0">
          <path strokeLinecap="round" d="M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2" />
        </svg>{ui.copy}
      </button>
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5 shrink-0">
          <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM16 11h2" />
        </svg>{ui.print}
      </button>
    </div>
    <p role="status" className="text-sm text-[var(--teal)]">{status && ui[status]}</p>
    {status === "manual" && <input readOnly dir="ltr" value={url} onFocus={event => event.target.select()} aria-label={ui.copy}
      className="mt-2 min-h-11 w-full rounded-md border border-current p-2 text-base" />}
  </>;
}
