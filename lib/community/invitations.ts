import { eventOccurrence, prayerSchedule } from "@/lib/community/events";
import { starterId } from "@/lib/community/conversation";

const publicTopics = new Set(["meeting-jesus", "prayer-and-faith", "loving-neighbours"]);

const publicReadings = new Set([
  "an-afternoon-with-jesus", "a-seat-at-the-table", "the-voice-by-the-road",
  "tears-for-a-friend", "a-prayer-from-the-cross", "when-mary-hears-her-name",
  "after-breakfast", "through-the-valley", "a-long-wait",
  "a-closed-door", "words-to-carry", "the-busy-house",
  "before-the-day-fills-up", "close-to-the-vine", "a-gift-before-the-work",
  "when-someone-else-succeeds", "after-the-mirror", "before-you-press-send",
  "putting-things-right", "your-part-in-peace", "justice-in-small-decisions",
  "bread-to-share", "the-guest-list", "the-best-seat",
  "a-body-with-many-parts", "what-you-can-offer", "the-clothes-tabitha-made",
  "comfort-to-pass-on", "on-the-mountain", "a-future-with-god",
]);
const publicGuides = new Set([
  "come-and-see", "still-waters", "room-to-listen", "grace-at-work", "a-shared-table", "quiet-prayer",
  "gentle-words", "one-body", "giving-comfort", "bread-to-share", "called-by-name", "all-things-new",
]);
const publicActions = new Set(["listen", "lend-a-hand", "make-room", "encourage", "thank-a-creator", "pray-together"]);

// Build from public identifiers only. Never copy a page URL, personal progress
// or anything from the message composer.
export function invitationPath(path: string) {
  const [route, query] = path.split("#", 1)[0].split("?");
  const params = new URLSearchParams(query);
  if (route === "/learn/week") {
    const guides = params.getAll("guide");
    return guides.length === 1 && publicGuides.has(guides[0]) ? route + "?guide=" + guides[0] : route;
  }
  if (route === "/community/studies") {
    const group = params.get("group");
    const session = params.get("session") ?? "1";
    if (!group || !["mark", "psalms", "letters"].includes(group) || !/^[1-3]$/.test(session)) return route;
    return route + "?group=" + group + "&session=" + session;
  }
  if (route === "/community/outreach" || route === "/learn/encouragement") {
    const outreach = route === "/community/outreach";
    const field = outreach ? "action" : "reading";
    const slug = params.get(field);
    return slug && (outreach ? publicActions : publicReadings).has(slug) ? route + "?" + field + "=" + slug : route;
  }
  if (route === "/community/events") {
    const event = eventOccurrence(params.get("event"), params.get("date"));
    return event?.path ?? route;
  }
  if (route === "/learn/journeys" || route === "/community/groups") {
    const field = route === "/learn/journeys" ? "journey" : "group";
    const slug = params.get(field);
    return prayerSchedule.some(item => item.group === slug) ? route + "?" + field + "=" + slug : route;
  }
  if (route === "/community") {
    const discussion = params.get("discuss");
    if (discussion && /^(lesson|devotion):[a-z0-9-]{1,80}$/.test(discussion)) {
      return "/community?discuss=" + encodeURIComponent(discussion);
    }
    const starter = starterId(params.get("starter"));
    return starter === "reading" ? "/community" : "/community?starter=" + starter;
  }
  if (route !== "/learn") return null;
  const section = params.get("section");
  if (section !== "challenges" && section !== "quizzes") return null;
  const key = section === "challenges" ? "challenge" : "quiz";
  const topic = params.get(key);
  const destination = "/learn?section=" + section;
  return topic && publicTopics.has(topic) ? destination + "&" + key + "=" + topic : destination;
}

export async function copyInvitation(path: string, origin: string, writeText: (link: string) => Promise<void>) {
  const destination = invitationPath(path);
  if (!destination) return null;
  const link = new URL(destination, origin).href;
  try {
    await writeText(link);
    return { copied: true, manual: "" };
  } catch {
    return { copied: false, manual: link };
  }
}
