import { devotions, readingPlans } from "@/lib/learn/devotions";

export type ReadingPlan = (typeof readingPlans)[number];

const formatDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

// A continuous cycle across months and leap days. Server pages and shared links
// use the same UTC date, without collecting a reader's location or activity.
export function dailyReading(date = new Date()) {
  const offset = Math.floor(date.getTime() / 86_400_000);
  const index = ((offset % devotions.length) + devotions.length) % devotions.length;
  return { devotion: devotions[index], date: date.toISOString().slice(0, 10), dateLabel: formatDate.format(date) };
}

type QueryValue = string | string[] | undefined;

export function planReading(slug: QueryValue, day: QueryValue) {
  const plan = readingPlans.find(item => item.slug === slug);
  if (!plan) return null;
  const number = day === undefined ? 1 : typeof day === "string" && /^[1-9]\d?$/.test(day) ? Number(day) : 0;
  if (number < 1 || number > plan.days.length) return null;
  return { plan, number, devotion: plan.days[number - 1] };
}

export function planHref(plan: ReadingPlan, day: number) {
  return { pathname: "/learn", query: { section: "plans", plan: plan.slug, day } } as const;
}
