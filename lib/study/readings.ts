import readings from "@/lib/learn/web-readings.json";
import { passageKey, pairs } from "./pairs";

export type Verse = { reference: string; number: string; text: string };
export type Reading = { reference: string; book: string; verses: Verse[] };
export type Result = { verse: Verse; passage: Reading };

export const library: Reading[] = Object.entries(readings).map(([reference, lines]) => {
  const book = reference.replace(/ \d.*$/, "");
  const chapter = reference.split(":")[0];
  return { reference, book, verses: lines.map(({ number, text }) => ({
    reference: number.includes(":") ? book + " " + number : chapter + ":" + number, number, text,
  })) };
}).sort((a, b) => a.reference.localeCompare(b.reference, "en", { numeric: true }));

export const books = [...new Set(library.map(item => item.book))];
const byKey = new Map(library.map(item => [passageKey(item.reference), item]));
const index = new Map<string, Result>();
for (const passage of library) {
  for (const verse of passage.verses) {
    const previous = index.get(verse.reference);
    // For overlapping selections, keep one result with the widest available context.
    if (!previous || previous.passage.verses.length < passage.verses.length) index.set(verse.reference, { passage, verse });
  }
}
export const concordance = [...index.values()];

export type CompareQuery = { left?: string | string[]; right?: string | string[] };
export function compareSelection(query: CompareQuery) {
  const find = (key?: string | string[]) => typeof key === "string" ? byKey.get(key) : undefined;
  const left = find(query.left);
  const right = find(query.right);
  if (left && right && left !== right) return { left, right, invalid: false };
  return {
    left: find(passageKey(pairs[0].left))!, right: find(passageKey(pairs[0].right))!,
    invalid: query.left !== undefined || query.right !== undefined,
  };
}

export function matchPattern(search: string, exact: boolean) {
  const clean = search.trim().slice(0, 100).replace(/\s+/g, " ");
  if (!clean) return null;
  // Match a whole book and chapter separately from verse text. John and 1 John
  // are different books even when the chapter and verse numbers coincide.
  const ref = clean.match(/^((?:[1-3] )?[a-z]+) (\d+)(?:\s*:\s*(\d+)(?:\s*[-–—]\s*(\d+))?)?$/i);
  if (ref) {
    const [, name, chapter, first, last] = ref;
    return { prefix: name.toLowerCase() + " " + chapter + ":", first: Number(first ?? 1), last: Number(last ?? first ?? Infinity), text: null };
  }
  const term = clean.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&")
    .replace(/['’]/g, "['’]").replace(/ /g, "\\s+");
  const pattern = exact ? "(?<![\\p{L}\\p{N}])" + term + "(?![\\p{L}\\p{N}])" : term;
  return { text: new RegExp("(" + pattern + ")", "iu") };
}

export function searchVerses(pattern: ReturnType<typeof matchPattern>, book: string) {
  if (!pattern) return [];
  return concordance.filter(({ passage, verse }) => {
    if (book && passage.book !== book) return false;
    if (pattern.text) return pattern.text.test(verse.text);
    if (!verse.reference.toLowerCase().startsWith(pattern.prefix)) return false;
    const number = Number(verse.reference.slice(pattern.prefix.length));
    return number >= pattern.first && number <= pattern.last;
  });
}

export function studySheet(verses: Verse[], notes: string) {
  return [
    "GospelArrow · Bible study", "World English Bible",
    ...verses.map(verse => verse.reference + "\r\n" + verse.text),
    ...(notes.trim() ? ["My notes", notes.trim()] : []),
  ].join("\r\n\r\n") + "\r\n";
}
