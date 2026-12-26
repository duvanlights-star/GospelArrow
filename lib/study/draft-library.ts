import { isLanguage, type GuideLanguage } from "@/lib/gospel/languages";
import { noteLimit, resolveSheet, type StudyEntry } from "./draft";
import type { SelectedVerse } from "./navigation";
import type { Reading } from "./readings";

export const nameLimit = 120;
export type Comparison = { left: string; right: string; focus?: SelectedVerse };
export type RestoredComparison = { pair: [Reading, Reading]; language: GuideLanguage; focus?: SelectedVerse };
type Reference = Pick<StudyEntry, "passage" | "reference">;
export type DraftContent = Comparison & {
  language: GuideLanguage; name: string; notes: string; verses: Reference[];
};
export type NamedDraft = { id: string; content: DraftContent };

export function draftContent(name: string, comparison: Comparison, language: GuideLanguage, entries: StudyEntry[], notes: string): DraftContent {
  const { left, right, focus } = comparison;
  return {
    name: name.trim() || [left, right].join(" · "), left, right, language,
    focus: focus && { passage: focus.passage, verse: focus.verse },
    verses: entries.map(({ passage, reference }) => ({ passage, reference })), notes,
  };
}

function reference(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 100;
}

// Keep a damaged collection intact rather than dropping records on a later save.
export function parseLibrary(raw: string | null | false): NamedDraft[] | null {
  if (raw === null) return [];
  if (raw === false) return null;
  try {
    const records = JSON.parse(raw);
    if (!Array.isArray(records)) return null;
    const seen = new Set<string>();
    for (const record of records) {
      const item = record?.content;
      if (!reference(record?.id) || seen.has(record.id) || !item ||
        typeof item.name !== "string" || !item.name.trim() || item.name.length > nameLimit ||
        typeof item.notes !== "string" || item.notes.length > noteLimit ||
        !reference(item.left) || !reference(item.right) || item.left === item.right || !isLanguage(item.language) ||
        (item.focus !== undefined && (!reference(item.focus?.passage) || !reference(item.focus?.verse))) ||
        !Array.isArray(item.verses) || item.verses.length > 4096 ||
        !item.verses.every((verse: Reference) => reference(verse?.passage) && reference(verse?.reference))) return null;
      seen.add(record.id);
    }
    return records;
  } catch { return null; }
}

export function resolveStudy(item: DraftContent, readings: Reading[]) {
  const left = readings.find(reading => reading.reference === item.left);
  const right = readings.find(reading => reading.reference === item.right);
  if (!left || !right || left === right || !isLanguage(item.language)) return null;
  const pair: [Reading, Reading] = [left, right];
  const { focus } = item;
  if (focus && !pair.some(reading => reading.reference === focus.passage &&
    reading.verses.some(line => line.reference === focus.verse))) return null;
  const sheet = item.verses.length || item.notes.trim() ? resolveSheet(JSON.stringify(item), readings) : { entries: [], notes: item.notes };
  if (!sheet) return null;
  return { ...sheet, comparison: { pair, language: item.language, focus } };
}

function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function filterDrafts(records: NamedDraft[], query: string, language: string) {
  const words = fold(query).trim().split(/\s+/);
  return records.filter(({ content: item }) => {
    if (language && language !== item.language) return false;
    const text = fold([item.name, item.left, item.right, item.focus?.verse, item.notes,
      ...item.verses.flatMap(verse => [verse.reference, verse.passage])].join(" "));
    return words.every(word => text.includes(word));
  });
}
