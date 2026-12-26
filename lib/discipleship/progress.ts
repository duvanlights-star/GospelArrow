import { sessionIds, type SessionId } from "@/lib/discipleship/sessions";

// One set of session IDs for all languages, independent of the reading library.
export const progressKey = "gospelarrow-discipleship-v1";
export type StudySnapshot = { completed: readonly SessionId[]; temporary: boolean };

export function readMarks(raw: string | null): SessionId[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? sessionIds.filter(id => value.includes(id)) : [];
  } catch {
    return [];
  }
}

export function nextStudy(session: SessionId, completed: readonly SessionId[]) {
  const index = sessionIds.indexOf(session);
  return [...sessionIds.slice(index + 1), ...sessionIds.slice(0, index)].find(id => !completed.includes(id));
}

type Browser = Pick<Window, "localStorage" | "addEventListener" | "removeEventListener">;

// The browser is resolved on subscription, never during server rendering.
// In-memory marks can survive client navigation if storage is unavailable.
export function createStudyProgress(browser: () => Browser) {
  let snapshot: StudySnapshot | null = null;
  const subscribers = new Set<() => void>();

  function publish(completed: readonly SessionId[], temporary: boolean) {
    if (snapshot && snapshot.temporary === temporary && snapshot.completed.length === completed.length &&
      snapshot.completed.every((id, i) => completed[i] === id)) return snapshot;
    snapshot = { completed, temporary };
    subscribers.forEach(update => update());
    return snapshot;
  }

  function refresh(): StudySnapshot {
    if (snapshot?.temporary) return snapshot;
    let raw: string | null;
    try {
      raw = browser().localStorage.getItem(progressKey);
    } catch {
      return publish(snapshot?.completed ?? [], true);
    }
    return publish(readMarks(raw), false);
  }

  function save(completed: SessionId[]) {
    let temporary = Boolean(snapshot?.temporary);
    if (!temporary) {
      try {
        const storage = browser().localStorage;
        if (completed.length) storage.setItem(progressKey, JSON.stringify(completed));
        else storage.removeItem(progressKey);
      } catch {
        temporary = true;
      }
    }
    publish(completed, temporary);
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === progressKey) refresh();
  }

  function subscribe(update: () => void) {
    subscribers.add(update);
    const host = browser();
    if (subscribers.size === 1) {
      host.addEventListener("storage", onStorage);
      host.addEventListener("pageshow", refresh);
      refresh();
    }
    return () => {
      subscribers.delete(update);
      if (!subscribers.size) {
        host.removeEventListener("storage", onStorage);
        host.removeEventListener("pageshow", refresh);
      }
    };
  }

  return {
    subscribe,
    snapshot: () => snapshot,
    mark(session: SessionId, done: boolean) {
      if (!sessionIds.includes(session) || typeof done !== "boolean") return;
      // Apply the requested state to the latest marks, including other tabs.
      const { completed } = refresh();
      if (completed.includes(session) === done) return;
      save(sessionIds.filter(id => id === session ? done : completed.includes(id)));
    },
    clear(confirmed: StudySnapshot) {
      // Never erase marks changed elsewhere while confirmation was open.
      if (refresh() !== confirmed) return false;
      save([]);
      return true;
    },
  };
}
