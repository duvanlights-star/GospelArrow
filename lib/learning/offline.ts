import type { Devotion } from "@/lib/learn/devotions";
import type { PassageStudy } from "@/lib/explore/checks";

export function offlineReading(devotion: Devotion, verses: { number: string; text: string }[], study: PassageStudy) {
  return [
    "GospelArrow · " + devotion.title, "", devotion.passage + " · World English Bible",
    ...verses.map(line => line.number + "  " + line.text), "",
    "Study guide · GospelArrow", study.introduction, "",
    "Look again", study.question, ...study.choices.map((choice, n) => (n + 1) + ". " + choice),
    "", "Reflection", devotion.reflection, "", "A prayer", devotion.prayer,
    "", "Put it into practice", devotion.action, "", "Return to verse " + study.evidence,
    study.choices[study.answer], study.explanation, "",
  ].join("\r\n");
}
