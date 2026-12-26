import type { CourseId } from "./curriculum";

// Navigation and browser progress need only stable course keys, without shipping the lesson text.
export const courseOrder = ["promise", "jesus", "church"] as const satisfies readonly CourseId[];
export const lessonsPerCourse = 4;
export type CourseQuery = { course?: string | string[]; lesson?: string | string[] };

export function courseSelection(query: CourseQuery) {
  const course = courseOrder.find(id => id === query.course) ?? "promise";
  const lesson = typeof query.lesson === "string" && /^[1-4]$/.test(query.lesson) ? Number(query.lesson) : 1;
  const invalid = (query.course !== undefined && course !== query.course)
    || (query.lesson !== undefined && String(lesson) !== query.lesson);
  return { course, lesson, invalid };
}

export function lessonPath(course: CourseId, lesson: number) {
  return `/courses/${course}/${lesson}` as const;
}

export function mentorPath(course: CourseId, lesson: number) {
  return `/mentorship?course=${course}&lesson=${lesson}` as const;
}

export function leaderPath(course: CourseId, lesson: number) {
  return `/churches/leaders?course=${course}&lesson=${lesson}` as const;
}
