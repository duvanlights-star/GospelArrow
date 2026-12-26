import type { ReadingFocus } from "@/lib/learn/guidance";
import type { PlanLength, Preferences } from "./plan";

// Keep only choices for this tab's current visit. Never serialise this to a URL,
// a Supabase record or browser storage, even if the reader remembers their pace.
type Preview = { focus?: ReadingFocus; reading?: string; prefs?: Preferences; days?: PlanLength };

export function createPreview() {
  let snapshot: Preview | null = null;
  const listeners = new Set<() => void>();
  function publish(value: Preview | null) {
    snapshot = value;
    listeners.forEach(notify => notify());
  }
  return {
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    read: () => snapshot,
    update: (change: Preview) => publish({ ...snapshot, ...change }),
    // Choosing a library focus supersedes a reading preview, not the pace
    // or company a reader chose for this visit.
    clearReading: () => publish(snapshot?.prefs ? { prefs: snapshot.prefs } : null),
    reset: () => publish(null),
  };
}

export const pathPreview = createPreview();
