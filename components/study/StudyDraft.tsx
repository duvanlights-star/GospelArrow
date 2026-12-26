"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { DraftGuard } from "@/components/learning/DraftGuard";
import { draftLabels } from "@/lib/study/draft-labels";
import { deskLabels } from "@/lib/study/desk-labels";
import { downloadSheet, draftKey, encodeSheet, readDraft, resolveSheet, subscribeToDraft, writeDraft,
  type StudyEntry } from "@/lib/study/draft";
import { studySheet } from "@/lib/study/sheet";
import type { Reading } from "@/lib/study/readings";
import { useGuideLanguage } from "./StudyLanguage";

const button = "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 px-3 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-60";
const snapshot = () => readDraft(window);
const server = () => null;
type Restore = { source: string; current: string | null };
type Message = "failed" | "conflict" | "invalid" | "removed" | "downloaded" | "error";

export function DraftBadge() {
  const [language] = useGuideLanguage();
  const stored = useSyncExternalStore(subscribeToDraft, snapshot, server);
  return typeof stored === "string" ? <span> · {draftLabels(language).available}</span> : null;
}

export function StudyDraft({ entries, notes, replace }: {
  entries: StudyEntry[]; notes: string; replace: (entries: StudyEntry[], notes: string) => void;
}) {
  const [language] = useGuideLanguage();
  const t = draftLabels(language);
  const labels = deskLabels(language);
  const stored = useSyncExternalStore(subscribeToDraft, snapshot, server);
  const current = encodeSheet(entries, notes);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [restore, setRestore] = useState<Restore | null>(null);
  const [notice, setNotice] = useState<{ code: Message; sheet: string | null } | null>(null);
  const message = notice?.sheet === current ? notice.code : null;
  const saved = current !== null && lastSaved === stored && current === stored;
  const changed = current !== null && !saved;
  const available = typeof stored === "string";

  function report(code: Message) { setNotice({ code, sheet: current }); }

  function download() {
    report(downloadSheet(studySheet(entries, notes, language, labels)) ? "downloaded" : "error");
  }

  function write(next: string | null) {
    if (stored === false) return;
    if (available && !window.confirm(next === null ? t.forget : t.replace)) return;
    const result = writeDraft(window, stored, next);
    if (result === "saved" || result === "removed") setLastSaved(next);
    if (result === "saved") setNotice(null);
    else report(result);
    window.dispatchEvent(new Event(draftKey));
  }

  // Loading the WEB collection is deferred until the reader asks to restore.
  // Never apply a late result to a changed sheet or a different browser draft.
  const finishRestore = useEffectEvent((request: Restore, library?: Reading[]) => {
    setRestore(null);
    if (request.current !== current || request.source !== snapshot()) {
      report("conflict");
      window.dispatchEvent(new Event(draftKey));
      return;
    }
    const result = library && resolveSheet(request.source, library);
    if (!result) { report("invalid"); return; }
    replace(result.entries, result.notes);
    setLastSaved(request.source);
    setNotice(null);
    document.getElementById("sheet")?.focus();
  });
  useEffect(() => {
    if (!restore) return;
    let active = true;
    import("@/lib/study/readings").then(
      data => { if (active) finishRestore(restore, data.library); },
      () => { if (active) finishRestore(restore); },
    );
    return () => { active = false; };
  }, [restore]);

  return <>
    {changed && <DraftGuard warning={t.warning} clear={() => {
      setRestore(null);
      setLastSaved(null);
      replace([], "");
    }} download={download} error={message === "error"} />}
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {current ? <button type="button" className={button + " bg-[var(--accent-hover)] text-[#201e0e] hover:bg-[var(--cream)]!"}
        onClick={download}>{labels.download} (TXT)</button> : <p className="text-sm text-[var(--text-secondary)]">{labels.emptySheet}</p>}
      {changed && stored !== false && <button type="button" aria-describedby="draft-privacy" className={button}
        disabled={!!restore} onClick={() => write(current)}>{t.save}</button>}
      {available && !saved && <button type="button" className={button + " text-[var(--teal)]"} disabled={!!restore}
        onClick={() => {
          if (current && !window.confirm(t.overwrite)) return;
          setNotice(null);
          setRestore({ source: stored, current });
        }}>{t.restore}</button>}
      {available && <button type="button" className="min-h-11 px-2 text-sm font-bold text-[var(--text-secondary)] underline underline-offset-4"
        disabled={!!restore} onClick={() => write(null)}>{t.remove}</button>}
    </div>
    <div className="mt-2 space-y-1 text-sm leading-6">
      <div role="status" aria-atomic="true" className="text-[var(--teal)]">
        <p>{restore ? t.restoring : saved ? t.saved : changed ? t.unsaved : available ? t.available : null}</p>
        {message === "downloaded" && <p>{t.downloaded}</p>}
        {message === "removed" && !available && <p>{t.removed}</p>}
      </div>
      {stored === false && <p className="text-[var(--accent-hover)]">{t.blocked}</p>}
      {(message === "failed" || message === "invalid" || message === "conflict" || message === "error") &&
        <p role="alert" className="text-[var(--accent-hover)]">{message === "error" ? t.warning.error : t[message]}</p>}
    </div>
  </>;
}
