import type { Verse } from "./readings";
import { careForVerse } from "@/lib/explore/care";

export function studySheet(verses: Verse[], notes: string) {
  const context = [...new Set(verses.map(verse => careForVerse(verse.reference)).filter(Boolean))];
  return [
    "GospelArrow · Bible study",
    ...context.map(note => "GospelArrow reading note\r\n" + note),
    "World English Bible",
    ...verses.map(verse => verse.reference + "\r\n" + verse.text),
    ...(notes.trim() ? ["My notes", notes.trim()] : []),
  ].join("\r\n\r\n") + "\r\n";
}
