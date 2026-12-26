import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { courseIds, courses } = await loadModule('../lib/courses/curriculum.ts');
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

// A position represents the same lesson in the course, calendar and saved progress.
// Each anchor pairs a detail in the WEB text with the idea explored that week.
const syllabus = {
  promise: [
    ['Genesis 12:1–9', 3, 'All the families', 'every family'],
    ['Genesis 15:1–6', 5, 'count the stars', 'stars'],
    ['Genesis 17:1–8', 5, 'name will be Abraham', 'new name'],
    ['Genesis 21:1–7', 6, 'laugh with me', 'laughter'],
  ],
  jesus: [
    ['Mark 2:13–17', 17, 'physician', 'doctor'],
    ['Mark 10:35–45', 45, 'ransom for many', 'ransom'],
    ['Luke 23:39–43', 43, 'with me in Paradise', 'Paradise'],
    ['Luke 24:36–49', 46, 'rise from the dead', 'bodily resurrection'],
  ],
  church: [
    ['Acts 2:32–41', 39, 'all who are far off', 'people far away'],
    ['Acts 16:11–15', 15, 'come into my house', 'hospitality'],
    ['1 Corinthians 12:14–22', 22, 'seem to be weaker', 'seem weaker'],
    ['1 Peter 4:8–11', 10, 'grace of God', 'God’s grace'],
  ],
};

const lessons = courseIds.flatMap(id => courses[id].lessons);

test('three four-week courses have stable reading positions and twelve distinct complete WEB passages', () => {
  assert.deepEqual(courseIds, Object.keys(syllabus));
  assert.deepEqual(Object.keys(courses), courseIds);
  assert.equal(lessons.length, 12);
  assert.equal(new Set(lessons.map(lesson => lesson.passage)).size, 12);
  for (const id of courseIds) {
    const course = courses[id];
    assert.equal(course.lessons.length, 4);
    for (const [index, [key, number, detail, theme]] of syllabus[id].entries()) {
      const lesson = course.lessons[index];
      assert.equal(lesson.passage, key);
      const [first, last] = key.match(/:(\d+)–(\d+)$/).slice(1).map(Number);
      const lines = getPassage(lesson.passage);
      assert.ok(lines?.every(line => line.text.trim()), key);
      assert.deepEqual(lines.map(line => Number(line.number)), Array.from({ length: last - first + 1 }, (_, i) => first + i), key);
      assert.ok(lines[number - first].text.includes(detail), key);
      assert.ok(lesson.explore.includes(theme), key);
    }
  }
});

test('every observation points into its reading and verse ranges in the notes are in bounds', () => {
  for (const lesson of lessons) {
    const verses = new Set(getPassage(lesson.passage).map(line => Number(line.number)));
    assert.match(lesson.observe, /\bverses? \d+/i, lesson.passage);
    for (const text of Object.values(lesson)) {
      for (const [, start, end = start] of text.matchAll(/\bverses? (\d+)(?:–(\d+))?/gi)) {
        assert.ok(verses.has(Number(start)) && verses.has(Number(end)) && Number(start) <= Number(end), text);
      }
    }
  }
});

test('all lessons have distinct questions, explanations, practices, prayers and group support', () => {
  const fields = ['title', 'passage', 'context', 'observe', 'explore', 'discuss', 'practice', 'prayer', 'mentor', 'leader'];
  const seen = new Set();
  for (const course of Object.values(courses)) {
    for (const field of ['title', 'intro', 'goal']) {
      assert.ok(course[field].trim() && !seen.has(course[field]));
      seen.add(course[field]);
    }
  }
  for (const lesson of lessons) {
    assert.deepEqual(Object.keys(lesson).sort(), [...fields].sort());
    for (const field of fields) {
      const text = lesson[field];
      assert.equal(typeof text, 'string', field);
      assert.ok(text.trim() && text.trim() === text && !seen.has(text), lesson.title + ' ' + field);
      seen.add(text);
      assert.doesNotMatch(text, /[<>\p{Bidi_Control}]|https?:\/\/|www\.|\b(upload|register|email|submit|sign in)\b/iu);
    }
    for (const field of ['observe', 'discuss', 'mentor']) assert.match(lesson[field], /\?$/);
    assert.ok(lesson.explore.split(/\s+/).length >= 50, lesson.title);
    assert.match(lesson.prayer, /Amen\.$/);
    assert.ok(!getPassage(lesson.passage).some(line => lesson.explore.includes(line.text)), lesson.title);
  }
});

test('facilitation notes protect privacy, allow refusal and address harmful uses of the passages', () => {
  assert.match(courses.promise.lessons[3].leader, /Avoid inviting personal accounts/);
  assert.match(courses.jesus.lessons[1].leader, /anyone can decline/);
  assert.match(courses.church.lessons[0].leader, /collective blame/);
  assert.match(courses.church.lessons[3].leader, /never requires concealing harm/);
});
