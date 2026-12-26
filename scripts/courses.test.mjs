import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadModule, moduleUrl } from "./load-module.mjs";

const paths = await moduleUrl("../lib/courses/paths.ts");
const curriculum = await moduleUrl("../lib/courses/curriculum.ts");
const { courseOrder, lessonsPerCourse, lessonPath, mentorPath, leaderPath, courseSelection } = await import(paths);
const { courseIds, courses } = await import(curriculum);
const imports = { "./paths": paths, "./curriculum": curriculum, "@/lib/seo": await moduleUrl("../lib/seo.ts") };
const web = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const { isCourse, allLessons, lessonNote, lessonText, studyPack } = await loadModule("../lib/courses/publication.ts", {
  ...imports,
  "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + web).toString("base64"),
  }),
});
const { mentoringPlan, agreements } = await loadModule("../lib/courses/mentorship.ts", imports);
const { studyCalendar } = await loadModule("../lib/courses/calendar.ts", { "./paths": paths });

test("lesson URLs, mentoring plans, leader tools and progress use a consistent, exact course order", () => {
  assert.deepEqual(courseIds, courseOrder);
  assert.equal(lessonsPerCourse, 4);
  assert.equal(allLessons().length, 12);
  for (const { course, lesson } of allLessons()) {
    assert.equal(isCourse(course), true);
    assert.deepEqual(courseSelection({ course, lesson }), { course, lesson: Number(lesson), invalid: false });
    assert.equal(lessonPath(course, Number(lesson)), "/courses/" + course + "/" + lesson);
    const search = "?course=" + course + "&lesson=" + lesson;
    assert.equal(leaderPath(course, Number(lesson)), "/churches/leaders" + search);
    assert.equal(mentorPath(course, Number(lesson)), "/mentorship" + search);
  }
  assert.deepEqual(courseSelection({}), { course: "promise", lesson: 1, invalid: false });
  for (const course of ["", "PROMISE", "toString", "__proto__", ["promise"], "church#private", "jesus?draft=private"]) {
    assert.equal(isCourse(course), false);
    assert.deepEqual(courseSelection({ course }), { course: "promise", lesson: 1, invalid: true });
  }
  for (const lesson of ["", "01", "0", "9", "2.0", "3e0", "-1", ["3"], ["1", "4"], "2#private"]) {
    assert.deepEqual(courseSelection({ course: "church", lesson }), { course: "church", lesson: 1, invalid: true });
  }
});

test("each course file contains the four full WEB readings, explanations, practices and mentoring prompts", () => {
  const verses = JSON.parse(web);
  for (const course of courseIds) {
    const file = studyPack(course);
    assert.equal(courses[course].lessons.length, lessonsPerCourse);
    assert.equal(file.match(/World English Bible/g)?.length, 4);
    assert.ok(file.includes(courses[course].goal));
    for (const [index, item] of courses[course].lessons.entries()) {
      const expected = verses[item.passage].map(verse => verse.number + " " + verse.text);
      for (const line of [...expected, ...lessonText(item), item.mentor, mentorPath(course, index + 1), lessonPath(course, index + 1)]) {
        assert.ok(file.includes(line), course + " " + line.slice(0, 40));
      }
      assert.ok(!file.includes(item.leader));
    }
  }
});

test("the English lesson, speech and downloaded study put guidance before difficult passages", () => {
  const file = studyPack("church");
  for (const [index, phrase] of [[0, "blaming Jewish people"], [3, "covering up harm"]]) {
    const lesson = courses.church.lessons[index];
    const note = lessonNote(lesson);
    const narration = lessonText(lesson);
    assert.ok(note.text.includes(phrase));
    const start = narration.indexOf(note.heading);
    assert.ok(start >= 0);
    assert.equal(narration[start + 1], note.text);
    assert.equal(narration[start + 2], lesson.passage + " · World English Bible");
    assert.ok(file.includes(narration.slice(start, start + 3).join("\r\n\r\n")));
  }
});

test("mentoring guides use the selected passage with four meetings and a public-only invitation", () => {
  for (const { course, lesson } of allLessons()) {
    const plan = mentoringPlan(course, Number(lesson));
    assert.equal(plan.selected.study, courses[course].lessons[Number(lesson) - 1]);
    assert.equal(plan.series.length, 4);
    assert.deepEqual(plan.selected.steps.map(step => step.time), ["0–5 min", "5–15 min", "15–25 min", "25–30 min"]);
    assert.ok(plan.invitation.includes("fine to say no"));
    assert.deepEqual(plan.invitation.match(/https?:\/\/[^\s]+/g), [plan.selected.url]);
    const link = new URL(plan.selected.url);
    assert.equal(link.pathname + link.search + link.hash, lessonPath(course, Number(lesson)));
    for (const meeting of plan.series) {
      for (const line of [meeting.open, meeting.close, meeting.study.mentor, meeting.study.practice, meeting.study.prayer, meeting.url, ...agreements]) {
        assert.ok(plan.text.includes(line));
      }
    }
  }
});

const origin = "https://example.org/courses?draft=private#more";
const now = new Date(2028, 1, 21, 21, 30);

test("calendar dates stay local across leap day and clock changes with a clean link for every lesson", () => {
  for (const pace of [7, 14]) {
    const file = studyCalendar("all", "2028-02-22", pace, origin, now);
    assert.equal(file.count, 12);
    assert.ok(file.calendar.endsWith("END:VCALENDAR\r\n"));
    assert.ok(!/ATTENDEE|ALARM|ORGANIZER|METHOD:|private|draft|#more/.test(file.calendar));
    assert.ok(file.calendar.split("\r\n").every(line => Buffer.byteLength(line) <= 75));
    const events = file.calendar.split("BEGIN:VEVENT\r\n").slice(1);
    assert.equal(events.length, 12);
    assert.equal(new Set(events.map(event => event.match(/UID:(.*)/)[1])).size, 12);
    for (const [index, event] of events.entries()) {
      const expected = new Date(Date.UTC(2028, 1, 22 + index * pace)).toISOString().slice(0, 10).replaceAll("-", "");
      const { course, lesson } = allLessons()[index];
      assert.ok(event.includes("DTSTART;VALUE=DATE:" + expected));
      assert.ok(event.includes("CLASS:PRIVATE") && event.includes("TRANSP:TRANSPARENT"));
      assert.ok(event.includes("URL:https://example.org" + lessonPath(course, Number(lesson))));
      if (index === 11) assert.equal(file.last.replaceAll("-", ""), expected);
    }
  }
});

test("a single course can start today and repeat into the next year without calendar invitations", () => {
  const file = studyCalendar("church", "2028-12-30", 14, origin, now);
  assert.equal(file.last, "2029-02-10");
  assert.equal(file.count, 4);
  assert.equal(file.calendar.match(/URL:https:\/\/example.org\/courses\/church\//g)?.length, 4);
  const local = studyCalendar("jesus", "2028-02-21", 7, "http://localhost:3000", now);
  assert.equal(local.count, 4);
  assert.ok(!local.calendar.includes("URL:"));
});

test("calendar rejects past, invalid and overflowing dates and unsupported choices", () => {
  for (const start of ["2028-02-20", "2028-02-31", "2028-13-01", "2028-01-00", "9999-12-30", "tomorrow", ""]) {
    assert.equal(studyCalendar("all", start, 14, origin, now), null);
  }
  assert.equal(studyCalendar("unknown", "2028-02-22", 7, origin, now), null);
  assert.equal(studyCalendar("all", "2028-02-22", 5, origin, now), null);
});
