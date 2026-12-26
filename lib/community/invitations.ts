import { eventOccurrence, prayerSchedule } from "@/lib/community/events";
import { starterId } from "@/lib/community/conversation";

const publicTopics = new Set(["meeting-jesus", "prayer-and-faith", "loving-neighbours"]);

// Build from public identifiers only. Never copy a page URL, personal progress
// or anything from the message composer.
export function invitationPath(path: string) {
  const [route, query] = path.split("#", 1)[0].split("?");
  const params = new URLSearchParams(query);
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
