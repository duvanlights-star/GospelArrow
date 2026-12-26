import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule, moduleUrl } from './load-module.mjs';

const { achievements } = await loadModule('../lib/learn/achievements.ts');
const { achievementCatalogue: catalogue } = await loadModule('../lib/learn/achievement-catalogue.ts',
  Object.fromEntries(await Promise.all(['community/outreach', 'community/studies', 'learn/journeys', 'learn/practice-progress', 'learn/practice', 'learn/devotions']
    .map(async name => ['@/lib/' + name, await moduleUrl('../lib/' + name + '.ts')]))));
const { updateReading, emptyLibrary } = await loadModule('../lib/learn/library.ts');
const badges = completed => achievements(catalogue, completed);
const badge = (completed, icon) => badges(completed).items.find(item => item.icon === icon);

test('only recognised private completions count, with no duplicate credit or prayer metrics', () => {
  const unrelated = ['prayer-peace','study-mark','journal:answered','chat:reply','quiz:bogus','devotion:unknown','outreach:other'];
  assert.equal(badges(unrelated).earned, 0);
  assert.equal(badges(Array(8).fill(catalogue.readings[0])).earned, 1);
  assert.equal(badges(catalogue.readings.slice(0, 7)).earned, 2);
  assert.ok(badge([catalogue.readings[1]], 'sun').href.endsWith('&day=1'));
  assert.ok(badge(catalogue.quizzes, 'lamp').earned);
});

test('each path badge tracks one path, returns to its first gap and supports revisits', () => {
  for (const [paths, icon, key] of [[catalogue.studies, 'scroll','session'],[catalogue.challenges, 'leaf','step'],[catalogue.journeys, 'mountain','stage']]) {
    const [a,b] = paths;
    const mixed = [a.ids[0], ...b.ids.slice(1)];
    const item = badge(mixed, icon);
    assert.equal(item.earned, false);
    assert.equal(item.count, b.ids.length - 1);
    assert.ok(item.href.endsWith(b.slug + '&' + key + '=1'));
    for (const path of paths) {
      assert.ok(badge(path.ids, icon).earned);
      assert.ok(badge(path.ids.filter((_, n) => n !== 1), icon).href.endsWith(path.slug + '&' + key + '=2'));
    }
  }
});

test('outreach needs one action from each setting and a saved action alone earns nothing', () => {
  const nearby = catalogue.actions.filter(a => a.setting === 'nearby').map(a => a.id);
  const online = catalogue.actions.filter(a => a.setting === 'online').map(a => a.id);
  assert.equal(badges(nearby).earned, 1);
  assert.ok(badge(nearby, 'world').href.endsWith('action=encourage'));
  assert.equal(badges([nearby[0],online[0]]).earned, 2);
  assert.equal(badges(updateReading(emptyLibrary, { kind:'saved', id: nearby[0], enabled:true }).completed).earned, 0);
});

test('all eight achievements derive from normal library actions and respond to undo and clear', () => {
  const ids = [...catalogue.readings, ...catalogue.quizzes, ...catalogue.actions.map(item => item.id),
    ...[...catalogue.studies, ...catalogue.challenges, ...catalogue.journeys].flatMap(item => item.ids)];
  const full = ids.reduce((state, id) => updateReading(state, { kind: 'completed', enabled: true, id }), emptyLibrary);
  assert.equal(badges(full.completed).earned, 8);
  assert.ok(badges(full.completed).items.every(item => item.count === item.goal));
  const undone = catalogue.studies.reduce((state,path) => updateReading(state, { kind:'completed', id:path.ids[0], enabled:false }), full);
  assert.equal(badges(undone.completed).earned, 7);
  assert.equal(badges(updateReading(full, { kind:'reset' }).completed).earned, 0);
});
