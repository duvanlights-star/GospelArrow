import { courseIds, courses } from "@/lib/courses/curriculum";
import { lessonPath } from "@/lib/courses/paths";
import { comparisonPath, pairs, passageKey } from "@/lib/study/pairs";
import { library } from "@/lib/study/readings";
import { discoveries } from "./discoveries";

// Keep the full Bible text and the curriculum on the server. The picker only
// needs labels and identifiers, and the reader receives one passage at a time.
const themes = { promise: "Promises in Genesis", jesus: "The way of Jesus", church: "Life together" };
const lessons = new Map(courseIds.flatMap(id => courses[id].lessons.map((lesson, index) => [
  lesson.passage,
  { title: lesson.title, href: lessonPath(id, index + 1), theme: themes[id], course: id, number: index + 1 },
] as const)));

const byKey = new Map(library.map(reading => [passageKey(reading.reference), reading]));
export const catalogue = library.map(({ reference, book }) => ({
  key: passageKey(reference), reference, book, theme: lessons.get(reference)?.theme,
}));

export function exploreSelection(value?: string | string[], verse?: string | string[]) {
  const found = typeof value === "string" ? byKey.get(value) : undefined;
  const reading = found ?? byKey.get("mark-10-35-45")!;
  const { reference } = reading;
  const lesson = lessons.get(reference);
  const sections = discoveries[reference];
  const pair = pairs.find(p => p.left === reference) ?? pairs.find(p => p.right === reference);
  const companion = pair && (pair.left === reference ? pair.right : pair.left);
  const selected = found && typeof verse === "string" ? found.verses.findIndex(item => passageKey(item.reference) === verse) : -1;
  const invalidPassage = value !== undefined && !found;
  const invalidVerse = verse !== undefined && selected < 0;
  return {
    invalid: invalidPassage || invalidVerse, invalidPassage, invalidVerse,
    initialIndex: Math.max(0, selected),
    key: passageKey(reference), reading, lesson, sections,
    relatedLesson: lesson ?? (companion ? lessons.get(companion) : undefined),
    comparison: companion ? { title: companion, href: comparisonPath(reference, companion) } : undefined,
  };
}
