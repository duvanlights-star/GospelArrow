import { isLanguage, type GuideLanguage } from "@/lib/gospel/languages";
import { comparisonPath, passageKey } from "@/lib/study/pairs";
import type { Reading } from "@/lib/study/readings";

export function linkedLanguage(value?: string | string[]) {
  return typeof value === "string" && isLanguage(value) ? value : undefined;
}

// Only add a validated language to known public study URLs. Never forward
// the address bar, private answers, sheet notes or search terms.
export function withLanguage<Path extends string>(path: Path, language: GuideLanguage) {
  if (language === "en" || !isLanguage(language)) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${language}` as const;
}

export type SelectedVerse = { passage: string; verse: string };

export function comparisonLink(left: string, right: string, language: GuideLanguage, focus?: SelectedVerse) {
  const pair = withLanguage(comparisonPath(left, right), language);
  if (!focus || (focus.passage !== left && focus.passage !== right)) return pair;
  const side = focus.passage === left ? "left" : "right";
  return `${pair}&verse=${passageKey(focus.verse)}&side=${side}` as const;
}

export function comparisonVerse(pair: { left: Reading; right: Reading; invalid: boolean },
  query: { verse?: string | string[]; side?: string | string[] }) {
  if (pair.invalid || typeof query.verse !== "string") return;
  const side = query.side ?? "left";
  if (side !== "left" && side !== "right") return;
  const reading = pair[side];
  const found = reading.verses.find(item => passageKey(item.reference) === query.verse);
  if (found) return { passage: reading.reference, verse: found.reference };
}
