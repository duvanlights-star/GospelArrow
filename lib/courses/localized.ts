import { absoluteUrl } from "@/lib/seo";
import { localNumber, studyLabels } from "@/lib/discipleship/labels";
import { editionLink } from "@/lib/discipleship/scripture";
import { courses, type CourseId } from "./curriculum";
import { passageFor } from "./publication";
import { courseWords, translatedPath, type CourseLanguage } from "./language";
import { guides } from "./translations";

const books: Record<string, string> = {
  Genesis: "GEN", Mark: "MRK", Luke: "LUK", Acts: "ACT", "1 Corinthians": "1CO", "1 Peter": "1PE",
};

export function localLesson(locale: CourseLanguage, course: CourseId, lesson: number) {
  const ui = courseWords[locale];
  const labels = studyLabels[locale];
  const english = courses[course].lessons[lesson - 1];
  const item = guides[locale][course].lessons[lesson - 1];
  const reference = english.passage.match(/^(.+) (\d+):(\d+)–(\d+)$/);
  if (!reference || !books[reference[1]]) throw new Error("Missing edition reference for " + english.passage);
  const [, book, chapter, first, last] = reference;
  const edition = editionLink(locale, books[book] + "." + chapter + "." + first + "-" + last);
  const path = translatedPath(locale, course, lesson);
  const sections = [
    { heading: ui.observe, text: item.observe },
    { heading: labels.reflect, text: item.explore },
    { heading: labels.question, text: item.discuss },
    { heading: labels.practice, text: item.practice },
    { heading: labels.prayer, text: item.prayer },
  ];
  const narration = [item.title, item.reference, ...sections.flatMap(row => [row.heading, row.text])];
  return { item, english, edition, path, sections, narration, verses: passageFor(english) };
}

export function translatedPack(locale: CourseLanguage, course: CourseId) {
  const volume = guides[locale][course];
  return [
    "GospelArrow · " + volume.title, courseWords[locale].intro,
    ...volume.lessons.flatMap((_, index) => {
      const reading = localLesson(locale, course, index + 1);
      return [
        courseWords[locale].lesson + " " + localNumber(locale, index + 1),
        reading.item.title,
        locale === "ar" ? reading.item.reference.replace(/[٠-٩:–]+$/, "\u2066$&\u2069") : reading.item.reference,
        reading.edition.url,
        reading.english.passage + " · World English Bible",
        reading.verses.map(verse => verse.number + " " + verse.text).join("\r\n"),
        ...reading.sections.flatMap(row => [row.heading, row.text]),
        absoluteUrl(reading.path),
      ];
    }),
    studyLabels[locale].recap,
  ].join("\r\n\r\n") + "\r\n";
}
