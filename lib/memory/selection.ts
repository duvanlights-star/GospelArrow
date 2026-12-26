import { concordance } from "@/lib/study/readings";
import { passageKey } from "@/lib/study/pairs";
import { careNotes } from "@/lib/explore/care";

// Keep the full concordance on the server. The picker only needs references.
const catalogue = new Map(concordance.map(item => [passageKey(item.verse.reference), item]));
export const references = concordance.map(item => item.verse.reference)
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
export const starters = ["Romans 12:15", "Matthew 6:11", "Psalm 119:12", "John 11:35", "1 Peter 4:9"];

export function memorySelection(value?: string | string[]) {
  const selected = typeof value === "string" ? catalogue.get(value) : undefined;
  const { verse, passage } = selected ?? catalogue.get(passageKey(starters[0]))!;
  const id = passageKey(verse.reference);
  return {
    verse, passage, id, invalid: value !== undefined && !selected,
    guidance: careNotes[passage.reference],
    explore: "/explore?passage=" + passageKey(passage.reference) + "&verse=" + id,
  };
}
