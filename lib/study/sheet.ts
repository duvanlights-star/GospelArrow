import type { Verse } from "./readings";
import { careForVerse } from "@/lib/explore/care";
import type { GuideLanguage } from "@/lib/gospel/languages";

export function studySheet(verses: Verse[], notes: string, language: GuideLanguage = "en",
  labels?: { title: string; note: string; notes: string }) {
  const context = [...new Set(verses.map(verse => careForVerse(verse.reference, language)).filter(Boolean))];
  return [
    "GospelArrow · " + (language === "en" ? "Bible study" : labels?.title ?? "Bible study"),
    ...context.map(note => (labels?.note ?? "GospelArrow reading note") + "\r\n" + note),
    "World English Bible",
    ...verses.map(verse => verse.reference + "\r\n" + verse.text),
    ...(notes.trim() ? [labels?.notes ?? "My notes", notes.trim()] : []),
  ].join("\r\n\r\n") + "\r\n";
}
