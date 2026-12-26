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
  { title: lesson.title, href: lessonPath(id, index + 1), theme: themes[id] },
] as const)));

const byKey = new Map(library.map(reading => [passageKey(reading.reference), reading]));
export const catalogue = library.map(({ reference, book }) => ({
  key: passageKey(reference), reference, book, theme: lessons.get(reference)?.theme,
}));

export function exploreSelection(value?: string | string[]) {
  const found = typeof value === "string" ? byKey.get(value) : undefined;
  const reading = found ?? byKey.get("mark-10-35-45")!;
  const { reference } = reading;
  const lesson = lessons.get(reference);
  const sections = discoveries[reference];
  const pair = pairs.find(p => p.left === reference) ?? pairs.find(p => p.right === reference);
  const companion = pair && (pair.left === reference ? pair.right : pair.left);
  return {
    invalid: value !== undefined && !found,
    key: passageKey(reference), reading, lesson, sections,
    relatedLesson: lesson ?? (companion ? lessons.get(companion) : undefined),
    comparison: companion ? { title: companion, href: comparisonPath(reference, companion) } : undefined,
  };
}
