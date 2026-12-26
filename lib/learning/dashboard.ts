import type { ReadingState } from "@/lib/learn/library";
import type { ReadingFocus } from "@/lib/learn/guidance";
import type { PracticePath } from "@/lib/learn/practice-progress";
import type { PlanLength } from "./plan";

// Keep completion marks when extending a plan. All four plans use the same
// thirty readings, so a finished set should lead to a distinct guided journey.
export function afterPlan(plan: { id: ReadingFocus; sessions: { id: string }[] }, days: PlanLength,
  completed: string[], journeys: PracticePath[]) {
  const gap = plan.sessions.findIndex(item => !completed.includes(item.id));
  if (gap >= 0 && gap < days) return null;
  if (gap >= days) {
    const length = gap < 14 ? 14 : 30;
    return { title: "Try the " + length + "-day plan · Day " + (gap + 1),
      href: { pathname: "/learn/plan", query: { plan: plan.id, days: length, day: gap + 1 }, hash: "plan-day" } };
  }
  const preferred = { service: "neighbours", prayer: "gratitude", explore: "neighbours", hope: "peace" }[plan.id];
  const open = journeys.filter(path => path.ids.some(id => !completed.includes(id)));
  const path = open.find(item => item.slug === preferred) ?? open[0];
  if (!path) return null;
  const stage = path.ids.findIndex(id => !completed.includes(id)) + 1;
  return { title: path.title + " · Stage " + stage, href: { pathname: "/learn/journeys", query: { journey: path.slug, stage } } };
}

type Reading = { id: string; title: string; passage: string; day: number };
export type Track = { id: ReadingFocus; label: string; sessions: Reading[] };
export type PlanReading = Reading & { plans: ReturnType<typeof planChoices> };

// A devotional mark belongs to the reading, not to one particular plan.
export function planChoices(id: string, plans: PracticePath[]) {
  return plans.flatMap(plan => {
    const day = plan.ids.indexOf(id) + 1;
    return day ? [{ title: plan.title, day, href: `/learn?section=plans&plan=${plan.slug}&day=${day}` as const }] : [];
  });
}

// Keep a reader's chosen focus intact while offering a saved reading that
// cannot appear in any learning path. Ignore unrelated or obsolete marks.
export function savedOutsidePaths(outside: PlanReading[], state: ReadingState) {
  const saved = state.saved.find(id => !state.completed.includes(id) && outside.some(item => item.id === id));
  return outside.find(item => item.id === saved);
}

// Use library marks, never visits, as evidence of completion. Prefer a saved
// reading inside the chosen focus. When that path is finished, look further.
export function recommend(tracks: Track[], state: ReadingState) {
  const active = tracks.find(track => track.id === state.focus) ?? tracks[0];
  const { completed, saved } = state;
  function choose(items: Reading[]) {
    const unread = items.filter(item => !completed.includes(item.id));
    return unread.find(item => saved.includes(item.id)) ?? unread[0];
  }
  const inFocus = choose(active.sessions);
  const reading = inFocus ?? choose(tracks.flatMap(track => track.sessions));
  const track = tracks.find(item => item.sessions.includes(reading)) ?? active;
  return {
    reading, track, finishedFocus: !inFocus,
    saved: Boolean(reading && saved.includes(reading.id)),
    done: track.sessions.filter(item => completed.includes(item.id)).length,
  };
}
