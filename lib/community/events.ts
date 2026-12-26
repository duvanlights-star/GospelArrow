// The weekly schedule and invitation dates are always UTC, including during
// daylight-saving changes. Convert to local time only for display.
export const prayerSchedule = [
  {
    group: "peace", title: "Peace in hard times", weekday: 2, hour: 19,
    passage: "Psalm 23:1–6",
    read: "Read the psalm slowly. What changes in verse 4 when the writer starts speaking directly to the shepherd?",
    pray: "Tell God about one worry in your own words. Leave some silence, then ask for the comfort of his presence.",
    respond: "Which words from the psalm could you carry into a difficult moment? Write them down or share just the phrase with the group.",
  },
  {
    group: "gratitude", title: "Giving thanks", weekday: 4, hour: 12,
    passage: "Ephesians 2:4–10",
    read: "Notice the gift Paul describes in verses 8 and 9. Then read verse 10 and look for the work that follows.",
    pray: "Thank God for his grace. Bring to mind someone whose kindness helped you understand what it means to receive a gift.",
    respond: "What act of kindness are you grateful for? Send a thank-you message, or describe the kindness to the group without naming anyone.",
  },
  {
    group: "neighbours", title: "Love for neighbours", weekday: 6, hour: 9,
    passage: "Mark 2:13–17",
    read: "Picture the meal in Levi’s house. Who is at the table with Jesus? Who questions his choice of company?",
    pray: "Think of someone who is often left out. Ask Jesus to help you notice what would make them feel welcome.",
    respond: "What invitation could you offer this week? Choose a day to make a call, share a meal or invite someone for a walk.",
  },
] as const;

type Slot = (typeof prayerSchedule)[number];
const duration = 15 * 60_000;

export function eventPath({ group, date }: { group: Slot["group"]; date: string }) {
  return `/community/events?event=${group}&date=${date}` as const;
}

function occurrence(slot: Slot, start: Date) {
  const startsAt = start.toISOString();
  const endsAt = new Date(start.getTime() + duration).toISOString();
  const date = startsAt.slice(0, 10);
  return { ...slot, date, startsAt, endsAt, path: eventPath({ group: slot.group, date }) };
}

export type PrayerEvent = ReturnType<typeof occurrence>;

export function eventOccurrence(group: unknown, date: unknown): PrayerEvent | null {
  const slot = prayerSchedule.find(item => item.group === group);
  if (!slot || typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return null;
  const start = new Date(date + "T00:00:00Z");
  // Date can silently normalise dates such as 30 February into March.
  if (start.getUTCDay() !== slot.weekday || start.toISOString().slice(0, 10) !== date) return null;
  start.setUTCHours(slot.hour);
  return occurrence(slot, start);
}

export function eventStatus(event: PrayerEvent, now = new Date()) {
  if (now.getTime() < Date.parse(event.startsAt)) return "upcoming";
  if (now.getTime() < Date.parse(event.endsAt)) return "in-progress";
  return "ended";
}

export function upcomingEvents(now = new Date()): PrayerEvent[] {
  return prayerSchedule.map(slot => {
    const start = new Date(now);
    start.setUTCDate(start.getUTCDate() + (slot.weekday - start.getUTCDay() + 7) % 7);
    start.setUTCHours(slot.hour, 0, 0, 0);
    if (start.getTime() + duration <= now.getTime()) start.setUTCDate(start.getUTCDate() + 7);
    return occurrence(slot, start);
  }).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

export function eventTime(event: PrayerEvent, timeZone = "UTC") {
  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  const calendar = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "short", year: "numeric" });
  const clock = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const parts = calendar.formatToParts(start);
  return {
    date: calendar.format(start),
    day: parts.find(part => part.type === "day")?.value,
    month: parts.find(part => part.type === "month")?.value,
    time: `${clock.format(start)}–${clock.format(end)}`,
  };
}

function calendarText(value: string) {
  return value.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");
}

function calendarDate(iso: string) {
  return iso.slice(0, 19).replace(/[-:]/g, "") + "Z";
}

// iCalendar content lines wrap at 75 UTF-8 bytes. Continuations begin with a
// space, and splitting a multi-byte character would corrupt the prayer text.
function foldLine(line: string) {
  const encoder = new TextEncoder();
  let bytes = 0;
  let result = "";
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += character;
    bytes += size;
  }
  return result;
}

export function eventCalendar(event: PrayerEvent, origin: string, created = new Date()) {
  const url = new URL(event.path, origin);
  const guide = [
    "Self-guided prayer with GospelArrow",
    "Read " + event.passage + " (3 minutes)",
    event.read,
    "Pray (7 minutes)",
    event.pray,
    "Respond (5 minutes)",
    event.respond,
    url.href,
  ].join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GospelArrow//Prayer calendar//EN",
    "BEGIN:VEVENT",
    `UID:prayer-${event.group}-${event.date}@${url.hostname}`,
    "DTSTAMP:" + calendarDate(created.toISOString()),
    "DTSTART:" + calendarDate(event.startsAt),
    "DTEND:" + calendarDate(event.endsAt),
    "SUMMARY:" + calendarText(event.title + " | GospelArrow prayer"),
    "DESCRIPTION:" + calendarText(guide),
    "URL:" + url.href,
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(foldLine).join("\r\n") + "\r\n";
}
