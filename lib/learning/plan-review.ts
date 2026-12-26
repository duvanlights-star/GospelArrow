import type { discipleshipPlans } from "./paths";
import type { ReflectionGuide } from "./reflections";
import { parsePlanLink, planReviewLink, planWindow } from "./plan";

type Param = string | string[];
export type ReviewPlanQuery = { plan?: Param; days?: Param; week?: Param; day?: Param };

// Public links describe a slice of the reading plan. The dates of someone's
// reading, their marks and their reflections never determine these URLs.
export function selectPlanReview(plans: typeof discipleshipPlans, query: ReviewPlanQuery, prompts: typeof import("./short-questions")) {
  const parsed = parsePlanLink(query);
  if (!parsed || typeof query.week !== "string" || !/^[1-5]$/.test(query.week)) return null;
  const { days, day: originDay } = parsed;
  const plan = plans.find(item => item.id === parsed.focus);
  const week = Number(query.week);
  const { count, start, end: last } = planWindow(days, (week - 1) * 7);
  if (!plan || week > count || (originDay !== undefined && (originDay <= start || originDay > last))) return null;
  const first = start + 1;
  const block = plan.sessions.slice(start, last);
  const closing = first === 29;
  const focus = plans.find(item => item.id === block[0]?.focus);
  if (!focus || block.length !== last - first + 1) return null;

  const review = (index: number) => index === week && originDay !== undefined
    ? planReviewLink(plan.id, days, originDay - 1)
    : planReviewLink(plan.id, days, (index - 1) * 7, false);
  const dayLink = (day: number) => ({
    pathname: "/learn/plan", query: { plan: plan.id, days: String(days), day: String(day) }, hash: "#plan-day",
  });
  const label = (n: number) => n === 5 ? "Closing days" : "Week " + n;
  return {
    title: plan.label, days, week, first, last, theme: block[0].theme,
    titleRange: label(week) + " · Days " + first + "–" + last,
    question: closing
      ? "What could walking by the Spirit look like in your next conversation? What might a gentle and truthful reply sound like?"
      : focus.review,
    href: review(week), originDay, returnPath: dayLink(originDay ?? first),
    sections: Array.from({ length: count }, (_, i) => ({ label: label(i + 1), href: review(i + 1) })),
    // Keep the full WEB passages and the rest of the plan on the server.
    readings: block.map(({ id, title, passage, reference, text, note, prayer, action }, i) => ({
      id, title, passage, reference, text, note, prayer, action,
      question: prompts.shortQuestions[id], alternative: prompts.gentleAlternatives[id],
      day: first + i, href: dayLink(first + i),
    })),
  };
}

export type PlanReviewData = NonNullable<ReturnType<typeof selectPlanReview>>;

// Account and guest completions are shared with My library. A mark says
// nothing about the exact day or setting in which someone read a passage.
export function reviewReadings(plan: PlanReviewData, completed: readonly string[] | undefined, returnUrl: string) {
  const guides: ReflectionGuide[] = plan.readings.map(item => ({
    title: item.title, slug: item.id, passage: item.passage, prayer: item.prayer, returnUrl, alternative: item.alternative,
    planReading: {
      day: item.day, reference: item.reference, text: item.text, note: item.note,
      marked: completed?.includes(item.id),
    },
    prompts: [
      item.question,
      "Which words from this reading would you like to bring to God, even as a question?",
      "What would be a kind and realistic way to live out this reading? What help might you need?",
      plan.question,
    ],
    review: {
      period: "week", label: plan.title + " · " + plan.days + "-day plan · " + plan.titleRange,
      activity: item.action,
      followUp: "What did you notice when you tried this step? Would you keep it, change it or let it go?",
    },
  }));
  const marked = guides.filter(guide => guide.planReading?.marked);
  const done = marked.length;
  const message = completed === undefined ? ""
    : !done ? "Choose any passage you remember, or read one now. You can reflect before marking a day."
    : done === guides.length ? "You’ve marked every reading in this section. Take a moment with one you’d like to remember."
    : done === 1 ? "One reading is enough to begin. Which words have stayed with you?"
    : "You can pause here. Look for something that connects two of the readings you marked.";
  const requested = guides.find(guide => guide.planReading?.day === plan.originDay);
  return { guides, selected: requested ?? marked[0] ?? guides[0], done, message };
}
