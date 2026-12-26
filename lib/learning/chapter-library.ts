import { devotions } from "@/lib/learn/devotions";
import { getPassage } from "@/lib/learn/readings";
import { studies } from "@/lib/explore/checks";
import { translatedChecks } from "@/lib/explore/translated-checks";
import { passageKey } from "@/lib/study/pairs";
import { recallPrompt } from "./chapter-practice";

// Only the quiz page receives these 30 chapters. Resolve the study and
// evidence on the server so unrelated courses stay out of the client bundle.
export const chapters = devotions.map((entry, n) => {
  const { passage, slug, verse } = entry;
  const chapter = passage.split(":")[0];
  const lines = getPassage(passage);
  const check = studies[passage];
  const translation = translatedChecks[passage];
  const focus = lines?.find(line => Number(line.number) === verse);
  if (!lines || lines.length < 3 || !focus || !check || !translation ||
    !lines.some(line => Number(line.number) === check.evidence)) throw new Error("Incomplete chapter " + chapter);
  const candidates = lines.filter(line => Number(line.number) !== verse && Number(line.number) !== check.evidence);
  const trace = candidates[n % candidates.length];
  const first = Math.max(0, Math.min(lines.indexOf(trace) - (n % 3), lines.length - 3));
  return {
    id: "devotion:" + slug, passage, chapter, key: passageKey(chapter), lines,
    check: { en: { question: check.question, choices: check.choices, explanation: check.explanation }, ...translation },
    correct: check.answer, evidence: String(check.evidence),
    focus: focus.number, recall: recallPrompt(chapter, focus.text),
    trace: trace.number, numbers: lines.slice(first, first + 3).map(line => line.number),
  };
});

export type Chapter = (typeof chapters)[number];
