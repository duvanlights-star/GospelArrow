import { achievementCatalogue } from "@/lib/learn/achievement-catalogue";
import { devotions, readingPlans } from "@/lib/learn/devotions";
import { weeks } from "@/lib/learn/weeks";
import type { ReturnPaths } from "@/lib/learn/return";

export const weekLinks = weeks.map(({ slug, title, devotion }) => ({
  slug, title, passage: devotions.find(item => item.slug === devotion)!.passage,
}));

const { journeys, challenges, studies } = achievementCatalogue;
const plans = readingPlans.map(({ title, slug, days }) => ({
  title, slug, ids: days.map(day => "devotion:" + day.slug),
}));
export const returnPaths: ReturnPaths = { weeks: weekLinks, journeys, challenges, studies, plans };
