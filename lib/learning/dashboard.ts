import type { ReadingState } from "@/lib/learn/library";
import type { ReadingFocus } from "@/lib/learn/guidance";

type Reading = { id: string; title: string; passage: string; day: number };
export type Track = { id: ReadingFocus; label: string; sessions: Reading[] };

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
