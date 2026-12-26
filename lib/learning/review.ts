import type { ReflectionGuide } from "./reflections";
import type { Devotion } from "@/lib/learn/devotions";
import { weekSelection, weeks } from "@/lib/learn/weeks";
import { monthlyThemes, weeklyPrompts, followUps } from "./review-themes";

type Param = string | string[] | undefined;
type Period = "week" | "month";

function reviewPath(period: Period, theme: string, start?: string) {
  return `/learn/review?period=${period}&theme=${theme}${start ? "&start=" + start : ""}` as const;
}

export function weeklyReflectionPath(slug: string, start?: string) {
  return `/learn/reflections?guide=${slug}${start ? "&start=" + start : ""}` as const;
}

function periodLabel(period: Period, start?: string) {
  const month = period === "month";
  if (!start) return month ? "Undated monthly review" : "Undated weekly review";
  return (month ? "" : "Week of ") + new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", day: month ? undefined : "numeric", month: "long", year: "numeric",
  }).format(new Date(start));
}

// A date belongs to a specific turn in the public schedule. A theme alone
// carries no date, even if it happens to be the current week's reading.
export function isReviewStart(period: Period, slug: string, start: Param, now: Date): start is string {
  if (typeof start !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(start)) return false;
  const date = new Date(start + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date > now || date.toISOString().slice(0, 10) !== start) return false;
  if (period === "month") return date.getUTCDate() === 1 && monthlyThemes[date.getUTCMonth()].slug === slug;
  const selected = weekSelection(undefined, date);
  return selected.start === start && selected.week.slug === slug;
}

export function growthReview(value: Param, now: Date, readings: Devotion[], theme?: Param, start?: Param) {
  const period = value === "month" ? "month" : "week";
  const invalid = value !== undefined && value !== period;
  const bySlug = new Map(readings.map(item => [item.slug, item]));
  function item(slug: string, devotion: string, prompts: readonly string[], title?: string) {
    const reading = bySlug.get(devotion);
    if (!reading || !prompts || !followUps[slug]) throw new Error("Missing review material");
    return { slug, title: title ?? reading.title, reading, prompts };
  }
  const topics = {
    week: weeks.map(week => item(week.slug, week.devotion, weeklyPrompts[week.slug], week.title)),
    month: monthlyThemes.map(month => item(month.slug, month.slug, month.prompts)),
  };
  const items = topics[period];
  const active = weekSelection(undefined, now);
  const index = period === "month" ? now.getUTCMonth() : weeks.indexOf(active.week);
  const current = items[index];
  const chosen = invalid ? undefined : items.find(item => item.slug === theme);
  const selected = chosen ?? current;
  const { slug, title, reading, prompts } = selected;

  // Use UTC Mondays or month starts so e.g. 31 March never skips February.
  const themes = [0, 1, 2].map(offset => {
    const topic = items[(index - offset + items.length) % items.length];
    const date = new Date(period === "month"
      ? Date.UTC(now.getUTCFullYear(), index - offset, 1)
      : Date.parse(active.start) - offset * 7 * 86_400_000);
    const start = date.toISOString().slice(0, 10);
    return { slug: topic.slug, title: topic.title, start, label: periodLabel(period, start), href: reviewPath(period, topic.slug, start) };
  });
  const dated = chosen && isReviewStart(period, slug, start, now) ? start : undefined;
  const selectedStart = chosen ? dated : themes[0].start;
  const guide = {
    title, slug, passage: reading.passage, prayer: reading.prayer, prompts,
    review: { label: periodLabel(period, selectedStart), period, start: selectedStart,
      activity: reading.action, followUp: followUps[slug] },
  } satisfies ReflectionGuide;
  function archive(kind: Period) {
    return topics[kind].map(({ slug, title, reading }) => ({
      slug, title, passage: reading.passage, href: reviewPath(kind, slug),
    }));
  }
  return {
    guide, reading, themes, href: reviewPath(period, slug, selectedStart),
    archive: { week: archive("week"), month: archive("month") },
    invalid, invalidTheme: !invalid && theme !== undefined && !chosen,
    invalidStart: !invalid && start !== undefined && !dated,
  };
}
