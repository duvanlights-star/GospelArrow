import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule, moduleUrl } from './load-module.mjs';

const sessionModule = await moduleUrl('../lib/discipleship/sessions.ts');
const { sessionIds } = await import(sessionModule);
const { progressKey, createStudyProgress, nextStudy, readMarks } = await loadModule('../lib/discipleship/progress.ts', {
  '@/lib/discipleship/sessions': sessionModule,
});
const { studyPath } = await loadModule('../lib/discipleship/paths.ts');
const { localeIds } = await loadModule('../lib/gospel/languages.ts');

function fixture(data = new Map()) {
  const browser = new EventTarget();
  browser.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const store = createStudyProgress(() => browser);
  const updates = [];
  const subscribe = () => store.subscribe(() => updates.push(store.snapshot()));
  const sync = (key = progressKey) => browser.dispatchEvent(Object.assign(new Event('storage'), { key }));
  return { data, browser, store, subscribe, sync, updates };
}

test('only recognised session IDs survive in a stable order', () => {
  for (const raw of [null, '', 'not json', 'true', '"follow"', '{"follow":true}', '["en/follow","__proto__",{},42]']) {
    assert.deepEqual(readMarks(raw), []);
  }
  assert.deepEqual(readMarks('["serve","pray","serve",null,"other","follow"]'), ['follow', 'pray', 'serve']);
});

test('mounting never writes and each explicit choice is shared by all six languages', () => {
  const { data, store, subscribe, updates } = fixture();
  assert.equal(store.snapshot(), null);
  const unsubscribe = subscribe();
  assert.equal(data.size, 0);
  assert.deepEqual(store.snapshot(), { completed: [], temporary: false });
  store.mark('follow', true);
  store.mark('follow', true);
  store.mark('unknown', true);
  store.mark('pray', 'no');
  assert.equal(updates.length, 2);
  assert.deepEqual([...data], [[progressKey, '["follow"]']]);
  unsubscribe();
  for (const locale of localeIds) {
    const tab = fixture(data);
    const close = tab.subscribe();
    assert.deepEqual(tab.store.snapshot().completed, ['follow']);
    const next = nextStudy('follow', tab.store.snapshot().completed);
    assert.equal(studyPath(locale, next), '/discipleship/' + locale + '/pray');
    close();
  }
  subscribe();
  store.mark('follow', false);
  assert.equal(data.has(progressKey), false);
});

test('next session skips completed work, wraps, and never points to the current session', () => {
  assert.equal(nextStudy('follow', ['pray']), 'serve');
  assert.equal(nextStudy('pray', ['serve', 'witness']), 'follow');
  assert.equal(nextStudy('witness', ['pray', 'serve']), 'follow');
  assert.equal(nextStudy('serve', ['follow', 'pray', 'witness']), undefined);
  for (const id of sessionIds) assert.equal(nextStudy(id, sessionIds), undefined);
});

test('two tabs merge explicit marks before storage events arrive and receive external resets', () => {
  const a = fixture();
  const b = fixture(a.data);
  const unsubscribe = a.subscribe();
  b.subscribe();
  a.store.mark('serve', true);
  b.store.mark('pray', true);
  assert.deepEqual(b.store.snapshot().completed, ['pray', 'serve']);
  a.sync('unrelated');
  assert.deepEqual(a.store.snapshot().completed, ['serve']);
  a.sync();
  assert.deepEqual(a.store.snapshot(), b.store.snapshot());
  const stable = a.store.snapshot();
  a.sync();
  assert.equal(a.store.snapshot(), stable);
  assert.equal(a.updates.length, 3);
  a.data.clear();
  a.sync(null);
  assert.deepEqual(a.store.snapshot().completed, []);
  unsubscribe();
  b.store.mark('follow', true);
  a.sync();
  assert.deepEqual(a.store.snapshot().completed, []);
  a.subscribe();
  assert.deepEqual(a.store.snapshot().completed, ['follow']);
});

test('a stale reset cannot erase newer decisions, and a fresh reset touches only this course', () => {
  const { data, store, subscribe } = fixture();
  data.set('another-collection', 'unrelated');
  subscribe();
  store.mark('pray', true);
  const confirmed = store.snapshot();
  data.set(progressKey, '["pray","witness"]');
  assert.equal(store.clear(confirmed), false);
  assert.deepEqual(store.snapshot().completed, ['pray', 'witness']);
  assert.equal(data.get(progressKey), '["pray","witness"]');
  assert.equal(store.clear(store.snapshot()), true);
  assert.deepEqual(store.snapshot(), { completed: [], temporary: false });
  assert.deepEqual([...data], [['another-collection', 'unrelated']]);
});

test('restricted browser storage falls back to in-memory progress across page subscriptions', () => {
  const { browser, subscribe, store, data } = fixture();
  Object.defineProperty(browser, 'localStorage', { get() { throw new Error('denied'); } });
  const unsubscribe = subscribe();
  assert.equal(store.snapshot().temporary, true);
  store.mark('serve', true);
  unsubscribe();
  subscribe();
  assert.deepEqual(store.snapshot(), { completed: ['serve'], temporary: true });
  assert.equal(store.clear(store.snapshot()), true);
  assert.deepEqual(store.snapshot().completed, []);
  assert.equal(data.size, 0);
});

test('failed writes or removals keep the visible choice temporary and leave stored data untouched', () => {
  for (const operation of ['setItem', 'removeItem']) {
    const { browser, data, store, subscribe, sync } = fixture();
    data.set(progressKey, '["follow"]');
    browser.localStorage[operation] = () => { throw new Error('blocked'); };
    subscribe();
    if (operation === 'setItem') store.mark('witness', true);
    else store.clear(store.snapshot());
    sync();
    browser.dispatchEvent(new Event('pageshow'));
    assert.deepEqual(store.snapshot(), { completed: operation === 'setItem' ? ['follow', 'witness'] : [], temporary: true });
    assert.equal(data.get(progressKey), '["follow"]');
  }
});
