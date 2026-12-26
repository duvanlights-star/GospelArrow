import type { ReadingState } from "@/lib/learn/library";
import type { ReadingFocus } from "@/lib/learn/guidance";
import type { PracticePath } from "@/lib/learn/practice-progress";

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
