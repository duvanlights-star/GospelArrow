import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule, moduleUrl } from './load-module.mjs';

const paths = await moduleUrl('../lib/courses/paths.ts');
const {
  courseProgressKey, createCourseProgress, lessonList, localDay, nextLesson, readCourseMarks, reviewDate, reviews,
} = await loadModule('../lib/courses/progress.ts', { '@/lib/courses/paths': paths });
const first = 'promise:1';
const mark = { completed: '2027-01-01' };

// Each tab has its own lifecycle, local clock and event queue. Sharing the map
// simulates a browser write becoming visible before its storage event arrives.
function tab(data = new Map()) {
  const timers = new Map();
  const host = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    },
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(id) { timers.delete(id); },
  });
  let time = new Date(2027, 0, 1, 23, 55);
  const store = createCourseProgress(() => host, () => time);
  const subscribe = () => store.subscribe(() => {});
  const sync = (key = courseProgressKey) => host.dispatchEvent(Object.assign(new Event('storage'), { key }));
  const day = date => { time = new Date(date + 'T09:00:00'); };
  const change = (key, action) => store.change(key, action, store.snapshot().marks[key]);
  return { data, timers, host, store, subscribe, sync, day, change };
}

test('only canonical lesson IDs and real, non-future calendar dates are recovered', () => {
  const today = '2027-01-09';
  for (const raw of [null, '', 'not json', 'true', '[]', '"promise:1"']) assert.deepEqual(readCourseMarks(raw, today), {});
  const raw = JSON.stringify({
    'promise:1': { ...mark, reviewed: '2027-01-08', details: 'discard' },
    'promise:2': { ...mark, reviewed: '2027-01-07' },
    'promise:3': { ...mark, reviewed: '2027-01-10' },
    'promise:4': { completed: '2027-01-10' },
    'promise:5': mark,
    'jesus:0': mark,
    'jesus:1': { completed: '2026-02-29' },
    'jesus:2': { completed: '2026-13-02' },
    'jesus:3': { completed: '2025-03-01T04:30:00Z' },
    'jesus:4': null,
    'church:1': { completed: '2024-02-29', reviewed: 'invalid' },
    unknown: mark,
  });
  assert.deepEqual(readCourseMarks(raw, today), {
    'promise:1': { ...mark, reviewed: '2027-01-08' },
    'promise:2': mark, 'promise:3': mark, 'church:1': { completed: '2024-02-29' },
  });
});

test('resume remembers a chosen course, same-day switches and skipped lessons across reloads', () => {
  const firstTab = tab();
  firstTab.subscribe();
  firstTab.change('church:1', 'complete');
  assert.equal(nextLesson(firstTab.store.snapshot().marks).key, 'church:2');
  firstTab.change('jesus:1', 'complete');
  const secondTab = tab(firstTab.data);
  secondTab.subscribe();
  assert.equal(nextLesson(secondTab.store.snapshot().marks).key, 'jesus:2');
  secondTab.change('jesus:4', 'complete');
  assert.equal(nextLesson(secondTab.store.snapshot().marks).key, 'jesus:2');
  secondTab.change('jesus:4', 'undo');
  secondTab.change('jesus:1', 'undo');
  assert.equal(nextLesson(secondTab.store.snapshot().marks).key, 'church:2');
  secondTab.change('jesus:1', 'complete');
  secondTab.change('church:1', 'undo');
  secondTab.change('church:1', 'complete');
  firstTab.sync();
  assert.equal(nextLesson(firstTab.store.snapshot().marks).key, 'church:2');
});

test('resume covers all 12 lessons, wraps and skips the current or already completed lesson', () => {
  assert.equal(lessonList.length, 12);
  assert.equal(new Set(lessonList.map(item => item.key)).size, 12);
  const marks = {};
  for (const course of ['promise', 'jesus', 'church']) {
    for (let lesson = 1; lesson <= 4; lesson++) {
      const key = course + ':' + lesson;
      assert.deepEqual(nextLesson(marks), { course, lesson, key });
      marks[key] = mark;
    }
  }
  assert.equal(nextLesson(marks), undefined);
  delete marks['jesus:3'];
  assert.equal(nextLesson(marks, lessonList[6]), undefined);
  assert.equal(nextLesson(marks, lessonList[11]).key, 'jesus:3');
  assert.equal(nextLesson(marks, lessonList[3]).key, 'jesus:3');
});

test('review suggestions use local calendar days through leap days, year boundaries and clock changes', t => {
  const previous = process.env.TZ;
  t.after(() => {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  });
  process.env.TZ = 'America/New_York';
  assert.equal(localDay(new Date('2027-03-14T03:30:00Z')), '2027-03-13');
  assert.equal(reviewDate({ completed: '2027-03-13' }), '2027-03-20');
  assert.equal(reviewDate({ completed: '2027-12-29' }), '2028-01-05');
  assert.equal(reviewDate({ completed: '2028-02-22' }), '2028-02-29');
  assert.equal(reviewDate({ ...mark, reviewed: '2028-02-29' }), '2028-03-30');
  assert.deepEqual(reviews({
    'church:2': mark, 'jesus:3': { ...mark, reviewed: '2027-01-08' }, 'promise:2': mark,
  }).map(item => item.key), ['promise:2', 'church:2', 'jesus:3']);
});

test('first review at seven days, then every 30 days from the actual review, with no accumulated backlog', () => {
  const { store, day, change, subscribe, data } = tab();
  assert.equal(store.snapshot(), null);
  subscribe();
  assert.equal(data.size, 0);
  assert.equal(change(first, 'review'), false);
  assert.equal(change(first, 'complete'), true);
  assert.deepEqual([...data], [[courseProgressKey, JSON.stringify({ [first]: mark })]]);
  day('2027-01-07');
  assert.equal(change(first, 'complete'), false);
  assert.equal(change(first, 'review'), false);
  day('2027-01-08');
  assert.equal(change(first, 'review'), true);
  assert.equal(change(first, 'review'), false);
  day('2027-02-06');
  assert.equal(change(first, 'review'), false);
  day('2027-02-07');
  assert.equal(change(first, 'review'), true);
  day('2027-09-10');
  assert.equal(change(first, 'review'), true);
  assert.equal(change(first, 'review'), false);
  assert.deepEqual(store.snapshot().marks, { [first]: { ...mark, reviewed: '2027-09-10' } });
  assert.equal(reviews(store.snapshot().marks)[0].date, '2027-10-10');
});

test('undo removes just that lesson and its review history, and reset preserves other collections', () => {
  const { data, subscribe, store, change, day } = tab();
  data.set('another-collection', 'kept');
  subscribe();
  assert.equal(change('promise:5', 'complete'), false);
  assert.equal(change(first, 'other'), false);
  change(first, 'complete');
  change('church:3', 'complete');
  day('2027-01-14');
  change(first, 'review');
  assert.equal(change(first, 'undo'), true);
  assert.deepEqual(store.snapshot().marks, { 'church:3': mark });
  change(first, 'complete');
  assert.deepEqual(store.snapshot().marks[first], { completed: '2027-01-14' });
  assert.equal(store.clear(store.snapshot()), true);
  assert.deepEqual([...data], [['another-collection', 'kept']]);
});

test('separate tab changes survive, stale undo or reset fails and external clears are reflected', () => {
  const a = tab();
  const b = tab(a.data);
  a.subscribe();
  b.subscribe();
  a.change(first, 'complete');
  const before = a.store.snapshot();
  b.change('jesus:4', 'complete');
  a.sync('unrelated');
  assert.deepEqual(a.store.snapshot().marks, { [first]: mark });
  assert.equal(a.store.clear(before), false);
  a.sync();
  assert.deepEqual(a.store.snapshot(), b.store.snapshot());
  const confirmed = a.store.snapshot();
  a.sync();
  assert.equal(a.store.snapshot(), confirmed);
  a.day('2027-01-08');
  b.day('2027-01-08');
  b.change(first, 'review');
  assert.equal(a.change(first, 'undo'), false);
  assert.equal(a.store.clear(confirmed), false);
  assert.deepEqual(a.store.snapshot().marks[first], { ...mark, reviewed: '2027-01-08' });
  a.data.clear();
  a.sync(null);
  assert.deepEqual(a.store.snapshot().marks, {});
});

test('an open tracker refreshes at midnight and on return and stops listening on unmount', () => {
  const { host, store, timers, subscribe, day, sync, data } = tab();
  const close = subscribe();
  assert.equal(timers.size, 1);
  const [[midnight, delay]] = timers;
  assert.ok(delay >= 300_000 && delay < 301_000);
  day('2027-01-02');
  midnight();
  assert.equal(store.snapshot().today, '2027-01-02');
  day('2027-01-03');
  host.dispatchEvent(new Event('pageshow'));
  assert.equal(store.snapshot().today, '2027-01-03');
  assert.equal(timers.size, 1);
  close();
  assert.equal(timers.size, 0);
  data.set(courseProgressKey, JSON.stringify({ [first]: mark }));
  sync();
  assert.deepEqual(store.snapshot().marks, {});
  subscribe();
  assert.deepEqual(store.snapshot().marks, { [first]: mark });
});

test('blocked storage keeps choices in memory without claiming persistence or overwriting saved marks', () => {
  for (const failure of ['access', 'getItem', 'setItem', 'removeItem']) {
    const { host, data, store, subscribe, change, sync } = tab();
    const denied = () => { throw new Error('denied'); };
    if (failure === 'access') Object.defineProperty(host, 'localStorage', { get: denied });
    else host.localStorage[failure] = denied;
    const initial = JSON.stringify({ [first]: mark });
    data.set(courseProgressKey, initial);
    const close = subscribe();
    if (failure === 'removeItem') store.clear(store.snapshot());
    else change('church:1', 'complete');
    assert.equal(store.snapshot().temporary, true);
    const temporary = store.snapshot().marks;
    close();
    subscribe();
    sync();
    assert.deepEqual(store.snapshot().marks, temporary);
    assert.equal(data.get(courseProgressKey), initial);
  }
});
