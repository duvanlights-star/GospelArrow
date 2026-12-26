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
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", day: month ? undefined : "numeric", month: "long", year: "numeric",
  });
  // Date each theme by its most recent turn in the cycle. Use the first of
  // the month so looking back from 31 March cannot roll February into March.
  function periodLabel(item: typeof topic) {
    const offset = (index - items.indexOf(item) + items.length) % items.length;
    return month
      ? date.format(Date.UTC(now.getUTCFullYear(), index - offset, 1))
      : "Week of " + date.format(Date.parse(active.start) - offset * 7 * 86_400_000);
  }
  const label = periodLabel(topic);
  const guide = {
    title: topic.title, slug: topic.slug, passage: reading.passage, prayer: reading.prayer,
    prompts: topic.prompts, review: { label, period },
  } satisfies ReflectionGuide;
  const themes = [0, 1, 2].map(offset => items[(index - offset + items.length) % items.length]);
  if (!themes.includes(topic)) themes.push(topic);
  return { guide, reading, invalid, invalidTheme: !invalid && theme !== undefined && !chosen,
    themes: themes.map(item => ({ slug: item.slug, title: item.title, label: periodLabel(item) })) };
}
