import type { Path } from "./paths";
import type { ReadingFocus } from "@/lib/learn/guidance";

export const planLengths = [7, 14, 30] as const;
export type PlanLength = (typeof planLengths)[number];
export const lengthKey = "gospelarrow-plan-days-v1";

export function readLength(): PlanLength {
  try {
    const raw = window.localStorage.getItem(lengthKey);
    return planLengths.find(n => String(n) === raw) ?? 7;
  } catch { return 7; }
}

export type PlanQuery = { plan?: string | string[]; days?: string | string[]; day?: string | string[] };
export function parsePlanLink({ plan, days, day }: PlanQuery) {
  if (plan === undefined && days === undefined && day === undefined) return null;
  if (plan !== "explore" && plan !== "hope" && plan !== "prayer" && plan !== "service") return false;
  const length = planLengths.find(n => String(n) === days);
  if (!length || (day !== undefined &&
    (typeof day !== "string" || !/^[1-9]\d?$/.test(day) || Number(day) > length))) return false;
  return { focus: plan as ReadingFocus, days: length, day: day === undefined ? undefined : Number(day) };
}

// Keep duplicate parameters invalid when reading a browser history entry.
export function planLocation(search: Pick<URLSearchParams, "getAll">) {
  const value = (key: string) => {
    const items = search.getAll(key);
    return items.length > 1 ? items : items[0];
  };
  const linked = parsePlanLink({ plan: value("plan"), days: value("days"), day: value("day") });
  return { linked, resume: linked === null && value("resume") === "1" } as const;
}

export function planReviewLink(focus: ReadingFocus, days: PlanLength, index: number, includeDay = true) {
  return `/learn/review?plan=${focus}&days=${days}&week=${Math.floor(index / 7) + 1}${includeDay ? "&day=" + (index + 1) : ""}` as const;
}

export function planWindow(total: PlanLength, index: number) {
  const week = Math.floor(index / 7);
  const start = week * 7;
  return { week, start, end: Math.min(start + 7, total), count: Math.ceil(total / 7) };
}

export const settings = {
  solo: {
    label: "On my own",
    read: "Read slowly. Pause on one detail you would like to ask God about.",
    recall: "Look away, say what you remember and check it against the verse.",
  },
  family: {
    label: "With family",
    read: "Read aloud. Invite someone to draw a detail or retell it in their own words. Anyone can pass.",
    recall: "Try a short phrase together. Let a listener choose which word to leave out next.",
  },
  church: {
    label: "With my church",
    read: "Invite a reader, then leave a quiet moment. Listen for a detail another person noticed. Let people pass.",
    recall: "Read a line together, then cover it and help each other recall the wording without keeping score.",
  },
};

export type Preferences = { minutes: 5 | 10 | 20; setting: keyof typeof settings };
export const defaults: Preferences = { minutes: 10, setting: "solo" };
export const preferenceKey = "gospelarrow-path-v1";

export function subscribeToPace(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(preferenceKey, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(preferenceKey, refresh);
  };
}

export function readPace() {
  try { return window.localStorage.getItem(preferenceKey); } catch { return null; }
}

export function planProgress(ids: string[], completed: string[]) {
  const marks = ids.map(id => completed.includes(id));
  const next = marks.indexOf(false);
  return { done: marks.filter(Boolean).length, next, marks };
}

export function parsePreferences(raw: string | null): Preferences | null {
  if (!raw) return null;
  try {
    const { minutes, setting } = JSON.parse(raw);
    if ((minutes === 5 || minutes === 10 || minutes === 20) &&
      (setting === "solo" || setting === "family" || setting === "church")) return { minutes, setting };
  } catch { /* Treat corrupt browser data as unset. */ }
  return null;
}

export function progress(path: Path, { completed, saved }: { completed: string[]; saved: string[] }) {
  const remaining = path.sessions.filter(session => !completed.includes(session.id));
  const next = remaining.find(session => saved.includes(session.id)) ?? remaining[0];
  return { done: path.sessions.length - remaining.length, next };
}

export function planText(path: Path, { minutes, setting }: Preferences) {
  const guide = settings[setting];
  return [
    "GospelArrow • " + path.label,
    guide.label + " • About " + minutes + " minutes per reading",
    "World English Bible (public domain)",
    guide.read,
    ...path.sessions.map((session, index) => [
      "", (index + 1) + ". " + session.title + " • " + session.passage,
      ...(session.note ? ["GospelArrow reading note · " + session.note] : []),
      ...session.lines.map(line => line.number + " " + line.text),
      "Focus verse · " + session.reference,
      session.question,
      ...(minutes >= 10 ? [guide.recall] : []),
      ...(minutes === 20 ? ["Read alongside " + session.companion + ". " + session.compare] : []),
      session.action,
    ].join("\n")),
  ].join("\n");
}
