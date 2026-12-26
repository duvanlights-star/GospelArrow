import { getPassage } from "@/lib/learn/readings";
import { absoluteUrl } from "@/lib/seo";
import { courses, courseIds, type CourseId, type Lesson } from "./curriculum";
import { lessonPath, mentorPath } from "./paths";

export function isCourse(value: string): value is CourseId {
  return courseIds.some(id => id === value);
}

export function allLessons() {
  return courseIds.flatMap(course => courses[course].lessons.map((_, index) => ({
    course, lesson: String(index + 1),
  })));
}

export function passageFor(study: Lesson) {
  const verses = getPassage(study.passage);
  if (!verses?.length) throw new Error("Missing course passage " + study.passage);
  return verses;
}

export function lessonText(study: Lesson) {
  return [
    study.title, study.context, study.passage + " · World English Bible",
    ...passageFor(study).map(verse => verse.number + " " + verse.text),
    "What do you notice?", study.observe,
    "A closer look", study.explore,
    "For reflection or discussion", study.discuss,
    "Putting it into practice", study.practice,
    "A prayer, if you wish", study.prayer,
  ];
}

export function studyPack(id: CourseId) {
  const course = courses[id];
  return [
    "GospelArrow · Deeper Bible courses", course.title, course.intro, course.goal,
    ...course.lessons.flatMap((study, index) => [
      "Lesson " + (index + 1), ...lessonText(study),
      "With a mentor", study.mentor, absoluteUrl(mentorPath(id, index + 1)),
      absoluteUrl(lessonPath(id, index + 1)),
    ]),
    "Return to one verse after a week. A month later, consider what has changed and where you still have questions.",
  ].join("\r\n\r\n") + "\r\n";
}
