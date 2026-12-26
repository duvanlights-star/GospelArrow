import type { ReflectionGuide } from "./reflections";
import type { Devotion } from "@/lib/learn/devotions";
import { weekSelection, weeks } from "@/lib/learn/weeks";
import { monthlyThemes, weeklyPrompts } from "./review-themes";

// Only public theme identifiers are accepted. A calendar label describes the
// review period, never an inference about what a reader did on a given date.
export function growthReview(value: string | string[] | undefined, now: Date, readings: Devotion[], theme?: string | string[]) {
  const month = value === "month";
  const invalid = value !== undefined && value !== "week" && !month;
  const period = month ? "month" : "week";
  const active = weekSelection(undefined, now);
  const items = month ? monthlyThemes.map(({ slug, prompts }) => ({
    slug, prompts, devotion: slug, title: readings.find(entry => entry.slug === slug)!.title,
  })) : weeks.map(({ slug, title, devotion }) => ({ slug, title, devotion, prompts: weeklyPrompts[slug] }));
  const index = month ? now.getUTCMonth() : weeks.indexOf(active.week);
  const current = items[index];
  const chosen = invalid ? undefined : items.find(item => item.slug === theme);
  const topic = chosen ?? current;
  const reading = readings.find(item => item.slug === topic.devotion);
  if (!reading || !topic.prompts) throw new Error("Missing review passage or prompts");
  const label = (month ? "" : "Week of ") + new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", day: month ? undefined : "numeric", month: "long", year: "numeric",
  }).format(month ? now : new Date(active.start));
  const guide = {
    title: topic.title, slug: topic.slug, passage: reading.passage, prayer: reading.prayer,
    prompts: topic.prompts, review: { label, period },
  } satisfies ReflectionGuide;
  const themes = [0, 1, 2].map(offset => items[(index - offset + items.length) % items.length]);
  if (!themes.includes(topic)) themes.push(topic);
  return { guide, reading, invalid, invalidTheme: !invalid && theme !== undefined && !chosen,
    themes: themes.map(({ slug, title }) => ({ slug, title })) };
}
