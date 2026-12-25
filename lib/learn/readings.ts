import readings from "@/lib/learn/web-readings.json";
import type { Devotion } from "@/lib/learn/devotions";

// Only attach a local passage to its exact reference. New references entered
// in the editor still have a Bible Gateway link until they have been imported.
export function getPassage(reference: string) {
  const key = reference.trim().replace(/[-—]/g, "–");
  return Object.hasOwn(readings, key) ? readings[key as keyof typeof readings] : undefined;
}

export function devotionVerse(devotion: Devotion) {
  const { passage, verse, endVerse = verse } = devotion;
  const lines = getPassage(passage)?.filter(item => Number(item.number) >= verse && Number(item.number) <= endVerse);
  if (!lines?.length || lines.length !== endVerse - verse + 1) return undefined;
  const range = verse === endVerse ? String(verse) : `${verse}–${endVerse}`;
  return { verse: passage.split(":")[0] + ":" + range, text: lines.map(item => item.text).join(" ") };
}
