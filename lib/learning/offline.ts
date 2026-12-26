import type { Devotion } from "@/lib/learn/devotions";
import type { PassageStudy } from "@/lib/explore/checks";
import { explorePath } from "@/lib/explore/links";
import { siteUrl } from "@/lib/seo";
import { careNotes } from "@/lib/explore/care";

// Use only the configured public site and the reading's own references. A
// saved file should reopen this passage even after the daily reading changes.
function studyLink(devotion: Devotion) {
  const chapter = devotion.passage.split(":")[0];
  const path = explorePath(devotion.passage, chapter + ":" + devotion.verse);
  return new URL(path, siteUrl.startsWith("https://") ? siteUrl : "https://gospel-arrow.vercel.app").href;
}

export function offlineReading(devotion: Devotion, verses: { number: string; text: string }[], study: PassageStudy) {
  const note = careNotes[devotion.passage];
  return [
    "GospelArrow · " + devotion.title, "",
    ...(note ? ["GospelArrow reading note", note, ""] : []),
    devotion.passage + " · World English Bible",
    ...verses.map(line => line.number + "  " + line.text), "",
    "Study guide · GospelArrow", study.introduction, "",
    "Look again", study.question, ...study.choices.map((choice, n) => (n + 1) + ". " + choice),
    "", "Reflection", devotion.reflection, "", "A prayer", devotion.prayer,
    "", "Put it into practice", devotion.action,
    "", "Open this passage in Scripture explorer", studyLink(devotion),
    "", "Return to verse " + study.evidence,
    study.choices[study.answer], study.explanation, "",
  ].join("\r\n");
}
