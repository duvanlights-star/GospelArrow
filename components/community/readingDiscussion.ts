import type { LearnLessonContent } from "@/lib/learn/content";
import { defaultLearnLessons } from "@/lib/learn/defaults";
import { readingPlans } from "@/lib/learn/devotions";
import type { ReadingDiscussion } from "@/lib/learn/discussion";
import { discussionQuestions } from "@/lib/learn/guidance";
import { dailyReading, planHref } from "@/lib/learn/reading-schedule";

const neutralQuestion = "What stands out to you in this passage, and why?";

export function isLessonDiscussion(id: string | string[] | undefined): id is string {
  return typeof id === "string" && /^lesson:[a-z0-9-]{1,80}$/.test(id);
}

// Published edits can retain the original slug. Compare the public content
// independently of the display order and the order of keys in JSONB.
export function matchesOriginalLesson(lesson: LearnLessonContent) {
  const original = defaultLearnLessons().find(item => item.slug === lesson.slug);
  if (!original) return false;
  function content(item: LearnLessonContent) {
    return JSON.stringify([
      item.label, item.kicker, item.title, item.introduction, item.scripture,
      item.sections.map(section => [section.heading, section.paragraphs]),
      item.reflection, item.prayer,
    ]);
  }
  return content(original) === content(lesson);
}

export function readingDiscussion(
  id: string | string[] | undefined,
  lessons: LearnLessonContent[] = [],
  date = new Date(),
): ReadingDiscussion {
  if (isLessonDiscussion(id)) {
    const lesson = lessons.find(item => `lesson:${item.slug}` === id);
    const reference = lesson?.scripture?.[0];
    const passage = typeof reference === "string" ? reference.trim() : "";
    if (lesson && passage && Array.isArray(lesson.sections)) {
      const question = matchesOriginalLesson(lesson) ? discussionQuestions[id] ?? neutralQuestion : neutralQuestion;
      return {
        id, title: lesson.title, passage, question,
        href: { pathname: "/learn", query: { lesson: lesson.slug } },
        context: "selected",
      };
    }
  }

  // Use the permanent plan day, so the link still opens the same reading
  // when a visitor comes back after the next daily rotation.
  const plan = readingPlans.find(item => item.slug === "follow-jesus")!;
  const selected = plan.days.find(item => `devotion:${item.slug}` === id);
  const devotion = selected ?? dailyReading(date).devotion;
  const readingId = `devotion:${devotion.slug}`;
  return {
    id: readingId, title: devotion.title, passage: devotion.passage,
    question: discussionQuestions[readingId] ?? neutralQuestion,
    href: planHref(plan, plan.days.findIndex(item => item.slug === devotion.slug) + 1),
    context: selected ? "selected" : id === undefined ? "daily" : "unavailable",
  };
}
