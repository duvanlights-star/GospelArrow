import type { ReflectionGuide } from "./reflections";
import type { Devotion } from "@/lib/learn/devotions";

const weekly = {
  slug: "the-busy-house",
  title: "When the week feels full",
  prompts: [
    "Mary makes time to listen. Which words of Jesus would you like to sit with again?",
    "What did you bring to God this week, even if it was only a sigh?",
    "Where did you offer or receive help? What would you like to thank someone for?",
    "What could you set aside for a few minutes this week to listen to Jesus?",
  ],
};

const monthly = {
  slug: "close-to-the-vine",
  title: "What helped you stay close?",
  prompts: [
    "Which part of a Bible reading has stayed with you this month? How has it shaped a choice?",
    "Jesus speaks of His words remaining in us. What has changed in the way you pray, or what still feels hard?",
    "Where have you noticed patience, kindness or courage growing in a relationship?",
    "Which small practice would you like to carry into the coming month? What help might you welcome?",
  ],
};

// A calendar label for the reader, never an inference about when they read.
export function growthReview(value: string | string[] | undefined, now: Date, readings: Devotion[]) {
  const month = value === "month";
  const start = new Date(now);
  if (!month) start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  const label = (month ? "" : "Week of ") + new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", day: month ? undefined : "numeric", month: "long", year: "numeric",
  }).format(start);
  const topic = month ? monthly : weekly;
  const reading = readings.find(item => item.slug === topic.slug);
  if (!reading) throw new Error("Missing review passage");
  const guide = {
    title: topic.title, slug: topic.slug, passage: reading.passage, prayer: reading.prayer,
    prompts: topic.prompts, review: { label, period: month ? "month" : "week" },
  } satisfies ReflectionGuide;
  return { guide, reading, invalid: value !== undefined && value !== "week" && !month };
}
