type ReadingReminder =
  | { error: string }
  | { first: Date; last: Date; calendar: string };

function publicWeek(origin: string) {
  let base: URL;
  try { base = new URL(origin); } catch { return null; }
  if (base.protocol !== "https:") return null;
  const url = new URL("/learn/week", base.origin);
  if (!url.hostname.includes(".") ||
    url.hostname.endsWith(".localhost") || /^[\d.]+$/.test(url.hostname)) return null;
  return url;
}

// All copy, timestamps and serialised URL components below are ASCII. The
// continuation space counts towards iCalendar's 75-octet content line limit.
function fold(line: string) {
  return line.slice(0, 75) + line.slice(75).replace(/.{1,74}/g, "\r\n $&");
}

function calendarFile(first: Date, created: Date, origin: string) {
  const url = publicWeek(origin);
  const pair = (part: number) => String(part).padStart(2, "0");
  // A floating DTSTART has no Z or TZID. Only the creation timestamp is UTC.
  const start = first.getFullYear() + pair(first.getMonth() + 1) + pair(first.getDate()) +
    "T" + pair(first.getHours()) + pair(first.getMinutes()) + "00";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GospelArrow//Weekly reading//EN",
    "BEGIN:VEVENT",
    "UID:weekly-reading-" + start + "@" + (url?.hostname ?? "gospelarrow"),
    "DTSTAMP:" + created.toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z",
    "DTSTART:" + start,
    "DURATION:PT10M",
    "RRULE:FREQ=WEEKLY;COUNT=4",
    "CLASS:PRIVATE",
    "SUMMARY:Bible reading with GospelArrow",
    "DESCRIPTION:Read this week's passage and take a moment to pray.",
    ...(url ? ["URL:" + url.href] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}

// Use local calendar days throughout. Adding 168 elapsed hours instead would
// move the reading by an hour across many daylight-saving boundaries.
export function weeklyReminder(now: Date, weekday: number, time: string, origin: string): ReadingReminder {
  if (!Number.isFinite(now.getTime()) || !Number.isInteger(weekday) || weekday < 0 || weekday > 6 ||
    typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return { error: "Choose a day and a valid local time." };
  }
  const [hour, minute] = time.split(":").map(Number);
  const at = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour, minute);
  let offset = (weekday - now.getDay() + 7) % 7;
  if (at(offset) <= now) offset += 7;
  const dates = Array.from({ length: 4 }, (_, week) => at(offset + week * 7));
  // A skipped hour is silently normalised by Date and may be skipped by the
  // calendar. Ask for a time that occurs on all four dates instead.
  if (dates.some(date => date.getDay() !== weekday || date.getHours() !== hour || date.getMinutes() !== minute)) {
    return { error: "The clocks change during these four weeks. Please choose another time that day." };
  }
  return { first: dates[0], last: dates[3], calendar: calendarFile(dates[0], now, origin) };
}
