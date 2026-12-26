import { courseOrder, lessonsPerCourse } from "@/lib/courses/paths";

export const courseProgressKey = "gospelarrow-courses-v1";
export const lessonList = courseOrder.flatMap(course =>
  Array.from({ length: lessonsPerCourse }, (_, i) => ({ course, lesson: i + 1, key: course + ":" + (i + 1) }))
);
export type LessonRef = typeof lessonList[number];
export type CourseMark = { completed: string; reviewed?: string };
export type CourseMarks = Partial<Record<string, CourseMark>>;
export type CourseSnapshot = { marks: CourseMarks; today: string; temporary: boolean };
export type CourseAction = "complete" | "undo" | "review";

export function localDay(date: Date) {
  const pair = (n: number) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + pair(date.getMonth() + 1) + "-" + pair(date.getDate());
}

// Marks represent local calendar dates. Use UTC only for arithmetic on the
// date parts, so a change of daylight saving cannot move a review by a day.
function dateValid(value: unknown, today: string): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) || value > today) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function reviewDate(mark: CourseMark) {
  const date = new Date((mark.reviewed ?? mark.completed) + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + (mark.reviewed ? 30 : 7));
  return date.toISOString().slice(0, 10);
}

export function readCourseMarks(raw: string | null, today: string): CourseMarks {
  const marks: CourseMarks = {};
  if (!raw) return marks;
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return marks; }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return marks;
  // Keep completion order across reloads, including several lessons on the same day.
  for (const key of Object.keys(parsed)) {
    if (!lessonList.some(item => item.key === key)) continue;
    const row = (parsed as Record<string, Partial<CourseMark>>)[key];
    if (!row || !dateValid(row.completed, today)) continue;
    const mark: CourseMark = { completed: row.completed };
    if (dateValid(row.reviewed, today) && row.reviewed >= reviewDate(mark)) mark.reviewed = row.reviewed;
    marks[key] = mark;
  }
  return marks;
}

export function nextLesson(marks: CourseMarks, current?: LessonRef) {
  const last = current?.key ?? Object.keys(marks).at(-1);
  const index = lessonList.findIndex(item => item.key === last);
  const order = index < 0 ? lessonList : [...lessonList.slice(index + 1), ...lessonList.slice(0, index)];
  const pending = order.filter(item => !marks[item.key]);
  return pending.find(item => item.course === lessonList[index]?.course) ?? pending[0];
}

export function reviews(marks: CourseMarks) {
  return lessonList.flatMap(item => {
    const mark = marks[item.key];
    return mark ? [{ ...item, date: reviewDate(mark) }] : [];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

function sameMark(left?: CourseMark, right?: CourseMark) {
  return left?.completed === right?.completed && left?.reviewed === right?.reviewed;
}

type Browser = Pick<Window, "localStorage" | "addEventListener" | "removeEventListener" | "setTimeout" | "clearTimeout">;

export function createCourseProgress(browser: () => Browser, clock = () => new Date()) {
  const listeners = new Set<() => void>();
  let current: CourseSnapshot | null = null;
  let timer: number | undefined;

  function publish(marks: CourseMarks, today: string, temporary: boolean): CourseSnapshot {
    const previous = current;
    if (previous && previous.today === today && previous.temporary === temporary &&
      Object.keys(previous.marks).join() === Object.keys(marks).join() &&
      lessonList.every(({ key }) => sameMark(previous.marks[key], marks[key]))) return previous;
    current = { marks, today, temporary };
    listeners.forEach(listener => listener());
    return current;
  }

  function refresh(now = clock()) {
    const today = localDay(now);
    if (current?.temporary) return publish(current.marks, today, true);
    let raw: string | null;
    try { raw = browser().localStorage.getItem(courseProgressKey); } catch {
      return publish(current?.marks ?? {}, today, true);
    }
    return publish(readCourseMarks(raw, today), today, false);
  }

  function save(marks: CourseMarks, latest: CourseSnapshot) {
    let temporary = latest.temporary;
    if (!temporary) {
      try {
        const storage = browser().localStorage;
        if (Object.keys(marks).length) storage.setItem(courseProgressKey, JSON.stringify(marks));
        else storage.removeItem(courseProgressKey);
      } catch {
        temporary = true;
      }
    }
    publish(marks, latest.today, temporary);
  }

  function sync() {
    if (!listeners.size) return;
    const host = browser();
    host.clearTimeout(timer);
    const now = clock();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timer = host.setTimeout(sync, midnight.getTime() - now.getTime() + 50);
    refresh(now);
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === courseProgressKey) refresh();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const host = browser();
    if (listeners.size === 1) {
      host.addEventListener("storage", onStorage);
      host.addEventListener("pageshow", sync);
      host.addEventListener("focus", sync);
      sync();
    }
    return () => {
      listeners.delete(listener);
      if (!listeners.size) {
        host.clearTimeout(timer);
        host.removeEventListener("storage", onStorage);
        host.removeEventListener("pageshow", sync);
        host.removeEventListener("focus", sync);
      }
    };
  }

  return {
    subscribe,
    snapshot: () => current,
    change(key: string, action: CourseAction, expected: CourseMark | undefined) {
      if (!lessonList.some(item => item.key === key)) return false;
      // Merge other lessons from the latest browser state, while protecting a
      // change to this lesson that has not reached the current tab yet.
      const latest = refresh();
      const mark = latest.marks[key];
      if (!sameMark(expected, mark)) return false;
      const marks = { ...latest.marks };
      if (action === "complete" && !mark) marks[key] = { completed: latest.today };
      else if (action === "undo" && mark) delete marks[key];
      else if (action === "review" && mark && reviewDate(mark) <= latest.today) {
        marks[key] = { ...mark, reviewed: latest.today };
      } else return false;
      save(marks, latest);
      return true;
    },
    clear(confirmed: CourseSnapshot) {
      if (refresh() !== confirmed) return false;
      save({}, confirmed);
      return true;
    },
  };
}
