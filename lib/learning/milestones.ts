import type { ReadingState } from "@/lib/learn/library";
import type { PlanReading, Track } from "./dashboard";

// Only use marks a reader chose to make. They have no timestamps or scores.
export function journeyOverview(tracks: Track[], readings: PlanReading[], state: ReadingState) {
  const index = new Map(readings.map(reading => [reading.id, reading]));
  const resolve = (ids: string[]) => Array.from(new Set(ids)).flatMap(id => index.get(id) ?? []);
  const finished = resolve(state.completed);
  const saved = resolve(state.saved).filter(reading => !state.completed.includes(reading.id));
  const paths = tracks.map(track => {
    const marks = track.sessions.map(item => state.completed.includes(item.id));
    return { ...track, marks, count: marks.filter(Boolean).length };
  });
  const milestones = [];
  if (finished.length) milestones.push("You finished a devotional. What stayed with you?");
  for (const track of paths) {
    if (track.count && track.count === track.sessions.length) milestones.push("You completed “" + track.label + "”. Which passage would you revisit?");
  }
  if (state.completed.some(id => id.startsWith("outreach:"))) milestones.push("You marked an act of service. What did you learn from the other person?");
  if (finished.length === readings.length && readings.length) milestones.push("You completed all 30 readings. Is there a theme you want to explore more deeply?");
  return { paths, finished, saved, milestones };
}
