import type { Reading, Verse } from "./readings";

export type StudyEntry = Verse & { passage: string };
type Browser = { readonly localStorage: Pick<Storage, "getItem" | "setItem" | "removeItem"> };
export const draftKey = "gospelarrow-study-draft-v1";
export const libraryKey = "gospelarrow-study-drafts-v2";
export const noteLimit = 6000;

// Keep only the words the reader typed and the references they picked. The
// text of a verse always comes from the same local WEB edition on restore.
export function encodeSheet(entries: StudyEntry[], notes: string) {
  if (!entries.length && !notes.trim()) return null;
  return JSON.stringify({ verses: entries.map(({ passage, reference }) => ({ passage, reference })), notes });
}

export function resolveSheet(raw: string, library: Reading[]) {
  if (raw.length > 512000) return null;
  try {
    const sheet = JSON.parse(raw);
    if (!Array.isArray(sheet?.verses) || typeof sheet.notes !== "string" || sheet.notes.length > noteLimit ||
      sheet.verses.length > 4096 || (!sheet.verses.length && !sheet.notes.trim())) return null;
    const seen = new Set<string>();
    const entries: StudyEntry[] = [];
    for (const item of sheet.verses) {
      const source = library.find(reading => reading.reference === item?.passage);
      const verse = source?.verses.find(line => line.reference === item.reference);
      if (!source || !verse || seen.has(verse.reference)) return null;
      entries.push({ ...verse, passage: source.reference });
      seen.add(verse.reference);
    }
    return { entries, notes: sheet.notes as string };
  } catch {
    return null;
  }
}

// false means storage is unavailable. It is never treated as an empty slot.
export function readDraft(browser: Browser, key: typeof draftKey | typeof libraryKey = draftKey) {
  try { return browser.localStorage.getItem(key); } catch { return false as const; }
}

export function writeDraft(browser: Browser, expected: string | null, next: string | null,
  key: typeof draftKey | typeof libraryKey = draftKey) {
  try {
    const storage = browser.localStorage;
    if (storage.getItem(key) !== expected) return "conflict";
    // Never pre-clear an existing draft. setItem keeps it intact on quota failure.
    if (next === null) storage.removeItem(key);
    else storage.setItem(key, next);
    return next === null ? "removed" : "saved";
  } catch {
    return "failed";
  }
}

export function subscribeToDraft(update: () => void) {
  function refresh(event: StorageEvent) {
    if (event.key === draftKey || event.key === libraryKey || event.key === null) update();
  }
  window.addEventListener("storage", refresh);
  window.addEventListener("pageshow", update);
  window.addEventListener(draftKey, update);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("pageshow", update);
    window.removeEventListener(draftKey, update);
  };
}

export function downloadSheet(text: string) {
  try {
    const anchor = document.createElement("a");
    const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }));
    try {
      anchor.href = url;
      anchor.download = "GospelArrow-study-sheet.txt";
      document.body.append(anchor);
      anchor.click();
    } finally {
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    return true;
  } catch {
    return false;
  }
}
