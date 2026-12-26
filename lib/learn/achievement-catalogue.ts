import { outreachActions, outreachId } from "@/lib/community/outreach";
import { studies, studyPath } from "@/lib/community/studies";
import { journeyPath, journeys } from "@/lib/learn/journeys";
import { challenges, quizzes } from "@/lib/learn/practice";
import { challengePath, quizId } from "@/lib/learn/practice-progress";
import { devotions } from "@/lib/learn/devotions";

// Send public IDs and path titles to the browser. Leave readings, questions and answers on the server.
export const achievementCatalogue = {
  readings: devotions.map(item => "devotion:" + item.slug),
  quizzes: quizzes.map(item => quizId(item.slug)),
  challenges: challenges.map(challengePath),
  journeys: journeys.map(journeyPath),
  studies: studies.map(studyPath),
  actions: outreachActions.map(item => ({ id: outreachId(item.slug), setting: item.setting, slug: item.slug })),
};

export type AchievementCatalogue = typeof achievementCatalogue;
