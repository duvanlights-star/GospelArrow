const destinations = {
  week: "/learn/review",
  month: "/learn/review?period=month",
  reflection: "/learn/reflections",
  plan: "/learn/plan",
};
export type ReturnKind = keyof typeof destinations;

const pair = (part: number) => String(part).padStart(2, "0");

function localDate(date: Date) {
  return date.getFullYear() + "-" + pair(date.getMonth() + 1) + "-" + pair(date.getDate());
}

// Keep the day of the month when possible, including a leap-year February.
export function suggestedReturn(now: Date, kind: ReturnKind) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  return localDate(kind === "month"
    ? new Date(y, m + 1, Math.min(d, new Date(y, m + 2, 0).getDate()), 12)
    : new Date(y, m, d + 7, 12));
}

function publicPage(origin: string, kind: ReturnKind) {
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || !url.hostname.includes(".") || url.hostname.endsWith(".localhost") ||
      /^[\d.]+$/.test(url.hostname)) return;
    return new URL(destinations[kind], url.origin);
  } catch {
    return;
  }
}

// Only fixed public links, an event time and generic copy can enter the file.
// The selected lesson, private answers and the page's actual URL are absent.
export function returnReminder(now: Date, kind: ReturnKind, day: string, time: string, origin: string) {
  if (!Object.hasOwn(destinations, kind) || !Number.isFinite(now.getTime()) ||
    typeof day !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) ||
    typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return { error: "Choose a date and a local time." };
  }
  const at = new Date(day + "T" + time + ":00");
  if (!Number.isFinite(at.getTime()) || localDate(at) !== day || pair(at.getHours()) + ":" + pair(at.getMinutes()) !== time) {
    return { error: "This date or time doesn’t exist on your local clock. Choose another." };
  }
  if (at <= now) return { error: "Choose a time in the future." };
  const url = publicPage(origin, kind);
  const stamp = now.toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
  const start = day.replaceAll("-", "") + "T" + time.replace(":", "") + "00";
  const calendar = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GospelArrow//Reflection//EN", "BEGIN:VEVENT",
    "UID:pause-" + kind + "-" + start + "@" + (url?.hostname ?? "gospelarrow"),
    "DTSTAMP:" + stamp, "DTSTART:" + start, "DURATION:PT10M", "CLASS:PRIVATE",
    "SUMMARY:Time to reflect", ...(url ? ["URL:" + url.href] : []),
    "BEGIN:VALARM", "TRIGGER:PT0S", "ACTION:DISPLAY", "DESCRIPTION:Time to reflect", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
    // All values are ASCII. Fold at 75 bytes, including the continuation space.
  ].map(line => line.slice(0, 75) + line.slice(75).replace(/.{1,74}/g, "\r\n $&")).join("\r\n");
  return { calendar, at, url: url?.href };
}
