import type { ReadingFocus } from "@/lib/learn/guidance";

export type ReadingState = {
  saved: string[];
  completed: string[];
  focus: ReadingFocus;
  largeText: boolean;
};

export type ReadingAction =
  | { kind: "saved" | "completed"; id: string; enabled: boolean }
  | { kind: "focus"; value: ReadingFocus }
  | { kind: "largeText"; value: boolean }
  | { kind: "reset" };

export type ReadingItem = {
  id: string;
  title: string;
  passage: string;
  href: { pathname: "/learn"; query: Record<string, string | number> };
};

export const guestLibraryKey = "gospelarrow-reading-library-v1";
export const emptyLibrary: ReadingState = { saved: [], completed: [], focus: "explore", largeText: false };

const validId = /^(lesson|devotion):[a-z0-9-]{1,80}$/;
// Practice uses the same private completion list, never the saved-reading
// list. A completion carries no score, answers, dates or shared profile data.
const outreachId = /^outreach:(?:listen|lend-a-hand|make-room|encourage|thank-a-creator|pray-together)$/;
// A guide can be saved as a whole. Its steps apply across weekly rotations.
// A post bookmark contains only its public UUID, never the post or author.
const weekId = /^(guide|week):(?:come-and-see|still-waters|room-to-listen|grace-at-work|a-shared-table|quiet-prayer|gentle-words|one-body|giving-comfort|bread-to-share|called-by-name|all-things-new)(:[1-3])?$/;
const postId = /^post:[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/;
const eventId = /^event:(?:peace|gratitude|neighbours):[1-9]\d{3}-\d{2}-\d{2}$/;
const practiceId = /^(?:study:(?:mark|psalms|letters):[1-3]|journey:(?:peace|gratitude|neighbours):[1-5]|quiz:[a-z0-9-]{1,60}|step:[a-z0-9-]{1,60}:[1-9][0-9]?)$/;
function validEntry(id: unknown, practice: boolean): id is string {
  if (typeof id !== "string") return false;
  const week = weekId.exec(id);
  if (week) return practice ? week[1] === "week" && Boolean(week[2]) : week[1] === "guide" && !week[2];
  return validId.test(id) || outreachId.test(id) || (practice ? practiceId.test(id) : eventId.test(id) || postId.test(id));
}
const limit = 256;

function ids(input: unknown, practice = false) {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter((id): id is string => validEntry(id, practice)))].slice(0, limit);
}

export function normalizeLibrary(input: unknown): ReadingState {
  if (!input || typeof input !== "object") return emptyLibrary;
  const data = input as Partial<ReadingState>;
  const focus = data.focus;
  return {
    saved: ids(data.saved),
    completed: ids(data.completed, true),
    focus: focus === "prayer" || focus === "hope" || focus === "service" ? focus : "explore",
    largeText: data.largeText === true,
  };
}

// A requested value can be applied to a newer snapshot without flipping another
// tab's change back. Saving and completing a reading are independent choices.
export function updateReading(state: ReadingState, action: ReadingAction): ReadingState {
  switch (action.kind) {
    case "reset": return emptyLibrary;
    case "focus": return { ...state, focus: action.value };
    case "largeText": return { ...state, largeText: action.value };
    default: {
      if (!validEntry(action.id, action.kind === "completed")) throw new Error("Invalid reading");
      const items = state[action.kind].filter(id => id !== action.id);
      if (action.enabled && items.length >= limit) throw new RangeError("Library full");
      return { ...state, [action.kind]: action.enabled ? [action.id, ...items] : items };
    }
  }
}

export function loadGuestLibrary(storage: Pick<Storage, "getItem">): ReadingState {
  const raw = storage.getItem(guestLibraryKey);
  if (!raw) return emptyLibrary;
  try { return normalizeLibrary(JSON.parse(raw)); } catch { return emptyLibrary; }
}

export function changeGuestLibrary(storage: Storage, action: ReadingAction): ReadingState {
  if (action.kind === "reset") {
    storage.removeItem(guestLibraryKey);
    return emptyLibrary;
  }
  const next = updateReading(loadGuestLibrary(storage), action);
  storage.setItem(guestLibraryKey, JSON.stringify(next));
  return next;
}

export function recommendations(items: ReadingItem[], suggestions: string[], completed: string[]) {
  const catalogue = new Map(items.map(item => [item.id, item]));
  return suggestions.flatMap(id => {
    const item = catalogue.get(id);
    return item && !completed.includes(id) ? [item] : [];
  }).slice(0, 3);
}
