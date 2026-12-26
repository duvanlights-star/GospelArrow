import type { Verse } from "./readings";

export function studySheet(verses: Verse[], notes: string) {
  return [
    "GospelArrow · Bible study", "World English Bible",
    ...verses.map(verse => verse.reference + "\r\n" + verse.text),
    ...(notes.trim() ? ["My notes", notes.trim()] : []),
  ].join("\r\n\r\n") + "\r\n";
}
