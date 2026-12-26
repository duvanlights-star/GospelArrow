import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const web = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const passages = JSON.parse(web);
const { modules, leadershipModule, developmentPlan } = await loadModule('../lib/leadership/track.ts', {
  '@/lib/courses/curriculum': await moduleUrl('../lib/courses/curriculum.ts'),
  '@/lib/courses/paths': await moduleUrl('../lib/courses/paths.ts'),
  '@/lib/study/pairs': await moduleUrl('../lib/study/pairs.ts'),
  '@/lib/learn/readings': await moduleUrl('../lib/learn/readings.ts', {
    '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + web).toString('base64'),
  }),
});
const site = 'https://example.org';
const expected = [
  ['serve', 'jesus', 2, 'Mark 10:35–45', 35, 45],
  ['listen', 'church', 3, '1 Corinthians 12:14–22', 14, 22],
  ['prepare', 'promise', 2, 'Genesis 15:1–6', 1, 6],
  ['equip', 'church', 4, '1 Peter 4:8–11', 8, 11],
];

test('ordered modules point to their own exact WEB readings and matched course resources', () => {
  assert.deepEqual(modules.map(item => item.slug), expected.map(([slug]) => slug));
  for (const [index, [slug, course, lesson, passage, start, end]] of expected.entries()) {
    const model = leadershipModule(slug);
    assert.equal(model.invalid, false);
    assert.equal(model.position, index);
    assert.equal(model.selected, modules[index]);
    assert.equal(model.passage, passage);
    assert.deepEqual(model.verses, passages[passage]);
    assert.deepEqual(model.verses.map(verse => Number(verse.number)),
      Array.from({ length: end - start + 1 }, (_, n) => start + n));
    assert.equal(model.study, '/courses/' + course + '/' + lesson);
    const comparison = new URL(model.compare, site);
    assert.equal(comparison.pathname, '/study-tools');
    assert.equal(comparison.searchParams.get('left'), passage.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    assert.ok(comparison.searchParams.get('right'));
    assert.equal(model.leaders, '/churches/leaders?course=' + course + '&lesson=' + lesson);
    assert.equal(model.mentor, '/mentorship?course=' + course + '&lesson=' + lesson);
  }
});

test('case actions, feedback, suggested wording and fieldwork are distinct for each skill', () => {
  const content = new Set();
  for (const item of modules) {
    assert.equal(item.options.length, 3);
    assert.equal(item.practice.length, 3);
    assert.equal(item.debrief.length, 2);
    for (const text of [
      item.question, item.reflection, item.scenario, item.prayer, ...item.practice, ...item.debrief,
      ...item.options.flatMap(option => [option.action, option.feedback, option.words]),
    ]) {
      assert.ok(text.trim().length);
      assert.ok(!content.has(text), 'Duplicated prompt ' + text);
      content.add(text);
    }
  }
});

test('offline plans include the full reading, every response, fieldwork, coach questions and clean return links', () => {
  for (const item of modules) {
    const model = leadershipModule(item.slug);
    const plan = developmentPlan(model, site + '/ignore?private=value#fragment');
    assert.equal(plan, developmentPlan(model, site));
    assert.ok(plan.includes(model.passage + ' · World English Bible\r\n'
      + model.verses.map(verse => verse.number + ' ' + verse.text).join('\r\n')));
    for (const text of [
      item.title, item.question, item.reflection, item.scenario, item.prayer, ...item.practice, ...item.debrief,
      ...item.options.flatMap(option => [option.action, option.feedback, option.words]),
      site + '/churches/leadership?module=' + item.slug,
      site + model.study, site + model.compare, site + model.leaders, site + model.mentor,
    ]) assert.ok(plan.includes(text), text);
    for (const other of modules.filter(other => other !== item)) assert.ok(!plan.includes(other.scenario));
  }
});

test('missing selection opens the first module and unexpected or repeated values never enter the plan', () => {
  const fallback = leadershipModule(undefined);
  assert.equal(fallback.invalid, false);
  assert.equal(fallback.selected.slug, 'serve');
  for (const value of ['', 'constructor', '__proto__', 'EQUIP', 'listen&private=example', ['equip'], ['listen', 'serve']]) {
    const result = leadershipModule(value);
    assert.equal(result.invalid, true);
    assert.equal(result.selected, fallback.selected);
    assert.equal(developmentPlan(result, site), developmentPlan(fallback, site));
  }
});
