import { courseOrder, lessonsPerCourse, lessonPath } from "./paths";
import type { CourseId } from "./curriculum";

const day = 86400000;
function formatDate(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}

// Calendar dates are all-day values, independent of DST and travel. No attendee,
// organiser, request method, notification, or private progress is included.
export function studyCalendar(scope: CourseId | "all", start: string, interval: number, publicOrigin: string, now: Date) {
  if ((scope !== "all" && !courseOrder.includes(scope)) || ![7, 14].includes(interval)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(now.getTime())) return null;
  const first = Date.parse(start + "T00:00:00Z");
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (!Number.isFinite(first) || formatDate(first) !== start || first < today) return null;
  const ids = scope === "all" ? courseOrder : [scope];
  const count = ids.length * lessonsPerCourse;
  const last = first + (count - 1) * interval * day;
  if (new Date(last).getUTCFullYear() > 9999) return null;
  const site = new URL(publicOrigin);
  const production = site.protocol === "https:" && site.hostname.includes(".") && !site.hostname.endsWith(".localhost");
  const stamp = now.toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
  const names = { promise: "Promises in Genesis", jesus: "The way of Jesus", church: "Life together" };
  const events = Array.from({ length: count }, (_, index) => {
    const course = ids[Math.floor(index / lessonsPerCourse)];
    const number = index % lessonsPerCourse + 1;
    const date = formatDate(first + index * interval * day).replaceAll("-", "");
    const url = new URL(lessonPath(course, number), site.origin);
    return [
      "BEGIN:VEVENT", "UID:course-" + course + "-" + number + "-" + date + "@gospelarrow",
      "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + date, "DURATION:P1D", "CLASS:PRIVATE", "TRANSP:TRANSPARENT",
      "SUMMARY:GospelArrow - " + names[course] + " - Lesson " + number,
      "DESCRIPTION:Read the passage and choose one way to practise it.",
      ...(production ? ["URL:" + url.href] : []), "END:VEVENT",
    ];
  });
  const calendar = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GospelArrow//Course readings//EN",
    ...events.flat(), "END:VCALENDAR",
  ].map(line => line.slice(0, 75) + line.slice(75).replace(/.{1,74}/g, "\r\n $&")).join("\r\n") + "\r\n";
  return { calendar, count, last: formatDate(last) };
}
