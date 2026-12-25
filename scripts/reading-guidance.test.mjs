import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const contentUrl = await moduleUrl('../lib/learn/content.ts');
const defaultsUrl = await moduleUrl('../lib/learn/defaults.ts', { '@/lib/learn/content': contentUrl });
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const scheduleUrl = await moduleUrl('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const guidanceUrl = await moduleUrl('../lib/learn/guidance.ts');
const { mergePublishedLearnContent } = await import(contentUrl);
const { defaultLearnLessons } = await import(defaultsUrl);
const { devotions } = await import(devotionsUrl);
const { dailyReading, planReading } = await import(scheduleUrl);
const { readingFocuses, discussionQuestions } = await import(guidanceUrl);
const { discussionHref } = await loadModule('../lib/learn/discussion.ts');
const { isLessonDiscussion, readingDiscussion } = await loadModule('../components/community/readingDiscussion.ts', {
  '@/lib/learn/defaults': defaultsUrl,
  '@/lib/learn/devotions': devotionsUrl,
  '@/lib/learn/guidance': guidanceUrl,
  '@/lib/learn/reading-schedule': scheduleUrl,
});
const passages = JSON.parse(await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8'));
const lessons = defaultLearnLessons();
const catalogue = [
  ...lessons.map(item => ({ id: 'lesson:' + item.slug, passage: item.scripture[0], title: item.title })),
  ...devotions.map(item => ({ id: 'devotion:' + item.slug, passage: item.passage, title: item.title })),
];
const today = new Date('2026-09-20T23:59:59Z');
const tomorrow = new Date('2026-09-21T00:00:00Z');

test('all six lessons and thirty devotions have a distinct question for their own passage', () => {
  assert.equal(lessons.length, 6);
  assert.equal(devotions.length, 30);
  assert.deepEqual(Object.keys(discussionQuestions).sort(), catalogue.map(item => item.id).sort());
  assert.equal(new Set(Object.values(discussionQuestions)).size, 36);
  for (const { id, passage, title } of catalogue) {
    const question = discussionQuestions[id];
    assert.match(question, /^[^?\r\n]+\?$/, id);
    assert.doesNotMatch(question, /https?:\/\/|\d+:\d+/, id);
    assert.ok(passages[passage]?.length, passage);
    assert.deepEqual(discussionHref(id), { pathname: '/community', query: { discuss: id } });
    const result = readingDiscussion(id, lessons, today);
    assert.equal(result.context, 'selected', id);
    assert.equal(result.id, id);
    assert.equal(result.title, title);
    assert.equal(result.passage, passage);
    assert.equal(result.question, question);
    assert.equal(result.href.pathname, '/learn');
    const { query } = result.href;
    if (id.startsWith('lesson:')) {
      assert.equal('lesson:' + query.lesson, id);
    } else {
      assert.equal(query.section, 'plans');
      assert.equal(query.plan, 'follow-jesus');
      assert.equal('devotion:' + planReading(query.plan, String(query.day))?.devotion.slug, id);
    }
  }
});

test('each reading focus offers a short sequence of available lessons and devotions', () => {
  assert.deepEqual(readingFocuses.map(item => item.id), ['explore', 'prayer', 'hope', 'service']);
  const ids = new Set(catalogue.map(item => item.id));
  for (const { id, label, description, suggestions } of readingFocuses) {
    assert.ok(label.trim() && description.trim(), id);
    assert.ok(suggestions.length >= 5 && suggestions.length <= 7, id);
    assert.equal(new Set(suggestions).size, suggestions.length, id);
    assert.ok(suggestions.every(item => ids.has(item)), id);
    assert.ok(suggestions.some(item => item.startsWith('lesson:')), id);
    assert.ok(suggestions.some(item => item.startsWith('devotion:')), id);
  }
});

test('custom and rewritten lessons receive a neutral question while reordering preserves the original', () => {
  const original = lessons.find(item => item.slug === 'gospel');
  const custom = { ...original, slug: 'quiet-waters', title: 'Quiet waters', scripture: [' Psalm 23:1–6 '] };
  const selected = readingDiscussion('lesson:quiet-waters', [custom], today);
  assert.equal(selected.context, 'selected');
  assert.equal(selected.title, custom.title);
  assert.equal(selected.passage, 'Psalm 23:1–6');
  assert.equal(selected.href.query.lesson, custom.slug);
  assert.match(selected.question, /\?$/);
  assert.ok(!Object.values(discussionQuestions).includes(selected.question));

  const reordered = Object.fromEntries(Object.entries({ ...original, sortOrder: 80 }).reverse());
  assert.equal(readingDiscussion('lesson:gospel', [reordered], today).question, discussionQuestions['lesson:gospel']);
  for (const change of [{ scripture: custom.scripture }, { sections: lessons[1].sections }]) {
    const edited = { ...original, ...change };
    assert.equal(readingDiscussion('lesson:gospel', [edited], today).question, selected.question);
  }
});

test('the daily prompt rotates at UTC midnight while an existing selection keeps its plan day', () => {
  const daily = readingDiscussion(undefined, [], today);
  assert.equal(daily.context, 'daily');
  assert.equal(daily.id, 'devotion:' + dailyReading(today).devotion.slug);
  assert.notEqual(readingDiscussion(undefined, [], tomorrow).id, daily.id);
  assert.deepEqual(readingDiscussion(daily.id, [], tomorrow), { ...daily, context: 'selected' });
});

test('archived, missing, incomplete and malformed selections fall back to today’s reading', () => {
  const expected = { ...readingDiscussion(undefined, [], today), context: 'unavailable' };
  const remaining = mergePublishedLearnContent(lessons, [{ slug: 'gospel', status: 'archived' }]);
  assert.deepEqual(readingDiscussion('lesson:gospel', remaining, today), expected);
  const empty = { ...lessons[0], scripture: ['  '] };
  assert.deepEqual(readingDiscussion('lesson:' + empty.slug, [empty], today), expected);
  assert.equal(isLessonDiscussion('lesson:quiet-waters'), true);
  for (const id of ['', 'devotion:missing', 'lesson:bad/id', ['lesson:gospel'], 'lesson:' + 'x'.repeat(81)]) {
    assert.equal(isLessonDiscussion(id), false);
    assert.deepEqual(readingDiscussion(id, lessons, today), expected);
  }
});

test('Psalm 119 ends the Words to carry reading before the next stanza heading', () => {
  const reading = devotions.find(item => item.slug === 'words-to-carry');
  assert.equal(reading.passage, 'Psalm 119:9–16');
  assert.deepEqual(passages[reading.passage].at(-1), {
    number: '16',
    text: 'I will delight myself in your statutes. I will not forget your word.',
  });
});
