import { concordance, library } from "@/lib/study/readings";
import { passageKey } from "@/lib/study/pairs";
import { careNotes } from "@/lib/explore/care";

// Keep the full concordance on the server. The picker only needs references.
const catalogue = new Map(concordance.map(item => [passageKey(item.verse.reference), item]));
const readings = new Map(library.map(item => [passageKey(item.reference), item]));
export const references = concordance.map(item => item.verse.reference)
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
export const starters = ["Romans 12:15", "Matthew 6:11", "Psalm 119:12", "John 11:35", "1 Peter 4:9"];

export function memorySelection(value?: string | string[], origin?: string | string[]) {
  const selected = typeof value === "string" ? catalogue.get(value) : undefined;
  const { verse, passage: widest } = selected ?? catalogue.get(passageKey(starters[0]))!;
  const source = selected && typeof origin === "string" ? readings.get(origin) : undefined;
  const matches = source?.verses.some(line => line.reference === verse.reference);
  const passage = source && matches ? source : widest;
  const id = passageKey(verse.reference);
  const link = (reference: string) => "/explore?passage=" + passageKey(reference) + "&verse=" + id;
  return {
    verse, passage, id, invalid: value !== undefined && !selected,
    invalidOrigin: Boolean(selected && origin !== undefined && !matches),
    guidance: careNotes[passage.reference] ?? careNotes[widest.reference],
    explore: link(passage.reference),
    wider: passage !== widest ? { reference: widest.reference, href: link(widest.reference) } : undefined,
  };
}
