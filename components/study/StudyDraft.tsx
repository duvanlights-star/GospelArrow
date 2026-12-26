"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { DraftGuard } from "@/components/learning/DraftGuard";
import { draftLabels } from "@/lib/study/draft-labels";
import { deskLabels } from "@/lib/study/desk-labels";
import { downloadSheet, draftKey, libraryKey, readDraft, resolveSheet, writeDraft, type StudyEntry } from "@/lib/study/draft";
import { draftContent, nameLimit, resolveStudy, type Comparison, type NamedDraft, type RestoredComparison } from "@/lib/study/draft-library";
import { studySheet } from "@/lib/study/sheet";
import type { Reading } from "@/lib/study/readings";
import { useGuideLanguage } from "./StudyLanguage";
import { useDraftLibrary } from "./DraftCount";
import { DraftShelf } from "./DraftShelf";

const button = "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 px-3 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-60";
type Restore = { source: string; current: string; record: NamedDraft | null };
type Active = { id: string | null; original: string; stamp: string };
type Message = "failed" | "conflict" | "invalid" | "removed" | "downloaded" | "error";

export function DraftBadge() {
  const [language] = useGuideLanguage();
  const { count } = useDraftLibrary();
  return count ? <span> · {draftLabels(language).library} ({count})</span> : null;
}

export function StudyDraft({ entries, notes, replace, comparison }: {
  entries: StudyEntry[]; notes: string; comparison: Comparison;
  replace: (entries: StudyEntry[], notes: string, restored?: RestoredComparison) => void;
}) {
  const [language] = useGuideLanguage();
  const t = draftLabels(language);
  const labels = deskLabels(language);
  const { records, raw, legacy, count } = useDraftLibrary();
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Active | null>(null);
  const [restore, setRestore] = useState<Restore | null>(null);
  const [notice, setNotice] = useState<{ code: Message; sheet: string } | null>(null);
  const content = draftContent(name, comparison, language, entries, notes);
  const current = JSON.stringify(content);
  const message = notice?.sheet === current ? notice.code : null;
  const stale = active && active.original !== (active.id ? JSON.stringify(records?.find(item => item.id === active.id)?.content) : legacy);
  const saved = active?.stamp === current && !stale;
  const changed = active ? !saved : !!(entries.length || notes.trim() || name.trim());
  const blocked = raw === false;
  const broken = !blocked && !records;

  function report(code: Message) { setNotice({ code, sheet: current }); }

  function download() {
    const text = [name.trim(), [content.left, content.right].join(" · "), content.focus?.verse,
      studySheet(entries, notes, language, labels)].filter(Boolean).join("\r\n");
    report(downloadSheet(text) ? "downloaded" : "error");
  }

  function clear() {
    setOpen(false);
    setRestore(null);
    setActive(null);
    setName("");
    setNotice(null);
    replace([], "");
  }

  function commit(result: ReturnType<typeof writeDraft>) {
    if (result === "conflict" || result === "failed") report(result);
    window.dispatchEvent(new Event(draftKey));
    return result === "saved" || result === "removed";
  }

  function save(update: boolean) {
    if (raw === false || !records) return;
    if (update && (!active?.id || stale || !window.confirm(t.replace))) return;
    try {
      const id = update && active?.id ? active.id : crypto.randomUUID();
      const next = [{ id, content }, ...records.filter(item => item.id !== id)];
      if (!commit(writeDraft(window, raw, JSON.stringify(next), libraryKey))) return;
      setActive({ id, original: current, stamp: current });
      setName(content.name);
      setNotice(null);
    } catch { report("failed"); }
  }

  function remove(record: NamedDraft | null) {
    if (!window.confirm(t.forget)) return;
    if (record) {
      if (!records || typeof raw !== "string") return;
      const next = records.filter(item => item.id !== record.id);
      if (!commit(writeDraft(window, raw, next.length ? JSON.stringify(next) : null, libraryKey))) return;
    } else if (typeof legacy !== "string" || !commit(writeDraft(window, legacy, null))) return;
    if (active?.id === (record?.id ?? null)) setActive(null);
    if (count === 1) setOpen(false);
    report("removed");
  }

  function beginRestore(record: NamedDraft | null) {
    const source = record ? raw : legacy;
    if (typeof source !== "string" || (changed && !window.confirm(t.overwrite))) return;
    setNotice(null);
    setRestore({ source, current, record });
  }

  // Load WEB text only after permission. An in-flight restore must still
  // match both the original source and everything now open in the editor.
  const finishRestore = useEffectEvent((request: Restore, library?: Reading[]) => {
    setRestore(null);
    const { record, source } = request;
    if (request.current !== current || source !== readDraft(window, record ? libraryKey : draftKey)) {
      report("conflict");
      window.dispatchEvent(new Event(draftKey));
      return;
    }
    const result = library && (record ? resolveStudy(record.content, library) : resolveSheet(source, library));
    if (!result) { report("invalid"); return; }
    const context = "comparison" in result ? result.comparison as RestoredComparison : undefined;
    replace(result.entries, result.notes, context);
    setName(record?.content.name ?? "");
    const stamp = JSON.stringify(record?.content ?? draftContent("", comparison, language, result.entries, result.notes));
    setActive({ id: record?.id ?? null, original: record ? stamp : source, stamp });
    setNotice(null);
    setOpen(false);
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
    {changed && <DraftGuard warning={t.warning} clear={clear} download={download} error={message === "error"} />}
    <label className="mt-4 block text-sm font-bold">{t.name}
      <input id="draft-name" type="text" dir="auto" aria-describedby="draft-privacy" value={name}
        onChange={event => setName(event.target.value)} maxLength={nameLimit} autoComplete="off" autoCorrect="off" spellCheck={false}
        placeholder={comparison.left + " · " + comparison.right}
        className="ga-control mt-1 block min-h-12 w-full min-w-0 max-w-xl rounded-xl px-3 text-base font-normal" />
    </label>
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button type="button" className={button + " bg-[var(--accent-hover)] text-[#201e0e] hover:bg-[var(--cream)]!"}
        onClick={download}>{labels.download} (TXT)</button>
      {records && <>
        {active?.id && !stale && changed && <button type="button" aria-describedby="draft-privacy" className={button}
          disabled={!!restore} onClick={() => save(true)}>{t.update}</button>}
        {(!saved || !active?.id) && <button type="button" aria-describedby="draft-privacy" className={button}
          disabled={!!restore} onClick={() => save(false)}>{active ? t.copy : t.save}</button>}
      </>}
      {(active || changed) && <button className={button} type="button" disabled={!!restore} onClick={() => {
        if (changed && !window.confirm(t.reset)) return;
        clear();
        document.getElementById("draft-name")?.focus();
      }}>{t.fresh}</button>}
    </div>
    <div className="mt-2 space-y-1 text-sm leading-6">
      <div role="status" aria-atomic="true" className="text-[var(--teal)]">
        <p>{restore ? t.restoring : saved ? t.saved : changed ? t.unsaved : null}</p>
        {message === "downloaded" && <p>{t.downloaded}</p>}
        {message === "removed" && <p>{t.removed}</p>}
      </div>
      {(blocked || broken) && <p className="text-[var(--accent-hover)]">{blocked ? t.blocked : t.damaged}</p>}
      {stale && <p role="alert" className="text-[var(--accent-hover)]">{t.conflict}</p>}
      {(message === "failed" || message === "invalid" || message === "conflict" || message === "error") &&
        <p role="alert" className="text-[var(--accent-hover)]">{message === "error" ? t.warning.error : t[message]}</p>}
    </div>
    {count > 0 && <div className="mt-4 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-3 @lg:p-4">
      <button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 text-start font-bold text-[var(--teal)]"
        aria-expanded={open} aria-describedby="draft-privacy" onClick={() => setOpen(!open)}>
        <span>{open ? t.hide : t.show} ({count.toLocaleString(language)})</span>
        <span aria-hidden="true" className="text-xl">{open ? "−" : "+"}</span>
      </button>
      {open && <DraftShelf language={language} records={records ?? []} legacy={typeof legacy === "string"}
        current={active ? active.id ?? "earlier" : undefined} busy={!!restore} onOpen={beginRestore} onRemove={remove} />}
    </div>}
  </>;
}
