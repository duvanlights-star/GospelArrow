export const memoryKey = "gospelarrow-memory-v1";
const intervals = [0, 1, 3, 7, 14, 30] as const;
export type Mark = { day: string; days: typeof intervals[number] };
export type Rating = "again" | "steady" | "comfortable";
export type Action = Rating | "save" | "remove";
type Catalogue = ReadonlyMap<string, string>;
type Snapshot = { raw: string | null; temporary: boolean; today: string };
type Browser = Pick<Window, "localStorage" | "addEventListener" | "removeEventListener" | "setTimeout" | "clearTimeout">;

function localDay(now: Date) {
  const pair = (part: number) => String(part).padStart(2, "0");
  return now.getFullYear() + "-" + pair(now.getMonth() + 1) + "-" + pair(now.getDate());
}

// Use the reader's calendar date, without adding fixed blocks of 24 hours
// across a daylight-saving boundary.
function addDays(day: string, days: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function dueDate({ day, days }: Mark) {
  return addDays(day, days);
}

export function nextDelay(days: number, rating: Rating): Mark["days"] {
  if (rating === "again") return 1;
  if (rating === "steady") return days < 3 ? 3 : days < 7 ? 7 : 14;
  return days < 3 ? 7 : days < 7 ? 14 : 30;
}

export function readMarks(raw: string | null, catalogue: Catalogue, today: string) {
  const result = new Map<string, Mark>();
  if (!raw) return result;
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return result; }
  if (!value || typeof value !== "object" || Array.isArray(value)) return result;
  // Travelling from UTC+14 to UTC-12 can move the local date back twice.
  // Preserve the actual saved day across edits to other verses.
  const latest = addDays(today, 2);
  for (const [id, row] of Object.entries(value)) {
    if (!catalogue.has(id) || !row || typeof row !== "object") continue;
    const { day, days } = row;
    if (!intervals.includes(days) || typeof day !== "string" ||
      !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) || day > latest) continue;
    const date = new Date(day + "T00:00:00Z");
    if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day) {
      result.set(id, { day, days });
    }
  }
  return result;
}

export function reviewQueue(marks: ReadonlyMap<string, Mark>) {
  return Array.from(marks, ([id, mark]) => ({ id, due: dueDate(mark) }))
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function reviewSchedule(state: Snapshot | null, catalogue: Catalogue) {
  const today = state?.today ?? "";
  const marks = readMarks(state?.raw ?? null, catalogue, today);
  const ordered = reviewQueue(marks);
  const due = ordered.filter(item => item.due <= today);
  return { today, marks, ordered, due };
}

// Hydrate one browser-only snapshot on subscription. Keep a temporary deck
// for client navigations if the browser blocks storage or runs out of space.
export function createDeck(browser: () => Browser, clock = () => new Date()) {
  const listeners = new Set<() => void>();
  let state: Snapshot | null = null;
  let timer: number | undefined;

  function publish(raw: string | null, temporary: boolean, today: string): Snapshot {
    if (state && state.raw === raw && state.temporary === temporary && state.today === today) return state;
    state = { raw, temporary, today };
    listeners.forEach(listener => listener());
    return state;
  }

  function refresh(now = clock()) {
    const today = localDay(now);
    if (state?.temporary) return publish(state.raw, true, today);
    let raw: string | null;
    try { raw = browser().localStorage.getItem(memoryKey); } catch {
      return publish(state?.raw ?? null, true, today);
    }
    return publish(raw, false, today);
  }

  function sync() {
    if (!listeners.size) return;
    const host = browser();
    const now = clock();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    host.clearTimeout(timer);
    timer = host.setTimeout(sync, tomorrow.getTime() - now.getTime() + 50);
    refresh(now);
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === memoryKey) refresh();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const host = browser();
    if (listeners.size === 1) {
      host.addEventListener("storage", onStorage);
      host.addEventListener("focus", sync);
      host.addEventListener("pageshow", sync);
      sync();
    }
    return () => {
      listeners.delete(listener);
      if (!listeners.size) {
        host.clearTimeout(timer);
        host.removeEventListener("storage", onStorage);
        host.removeEventListener("focus", sync);
        host.removeEventListener("pageshow", sync);
      }
    };
  }

  function change(catalogue: Catalogue, id: string, action: Action, expected?: Mark) {
    if (!catalogue.has(id)) return false;
    const latest = refresh();
    const marks = readMarks(latest.raw, catalogue, latest.today);
    const previous = marks.get(id);
    if (previous?.day !== expected?.day || previous?.days !== expected?.days) return false;
    if (action === "save" && !previous) marks.set(id, { day: latest.today, days: 0 });
    else if (action === "remove" && previous) marks.delete(id);
    else if (previous && (action === "again" || action === "steady" || action === "comfortable")) {
      marks.set(id, { day: latest.today, days: nextDelay(previous.days, action) });
    } else return false;
    const raw = marks.size ? JSON.stringify(Object.fromEntries(marks)) : null;
    let temporary = latest.temporary;
    if (!temporary) {
      try {
        const storage = browser().localStorage;
        if (raw) storage.setItem(memoryKey, raw);
        else storage.removeItem(memoryKey);
      } catch {
        temporary = true;
      }
    }
    publish(raw, temporary, latest.today);
    return true;
  }

  return { subscribe, snapshot: () => state, change };
}
