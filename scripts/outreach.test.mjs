import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const outreach = await moduleUrl('../lib/community/outreach.ts');
const { outreachAction, outreachActions, outreachId, outreachPath } = await import(outreach);
const { emptyLibrary, normalizeLibrary, updateReading } = await loadModule('../lib/learn/library.ts');
const { readingPlans } = await loadModule('../lib/learn/devotions.ts');
const passages = JSON.parse(await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8'));

test('six distinct outreach actions have a verse and a matching full devotional', () => {
  const plan = readingPlans.find(item => item.slug === 'follow-jesus');
  assert.equal(outreachActions.length, 6);
  assert.equal(new Set(outreachActions.map(item => item.slug)).size, 6);
  for (const setting of ['nearby', 'online']) {
    assert.equal(outreachActions.filter(action => action.setting === setting).length, 3);
  }
  for (const action of outreachActions) {
    const { slug, title, passage, verse, idea } = action;
    assert.match(slug, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(title && idea);
    assert.equal(outreachAction(slug), action);
    assert.equal(outreachPath(slug), '/community/outreach?action=' + slug);
    for (let number = verse; number <= (action.endVerse ?? verse); number++) {
      assert.ok(passages[passage]?.some(row => Number(row.number) === number && row.text), passage);
    }
    assert.ok(plan.days.some(day => day.passage === passage), passage);
  }
});

test('only exact public actions resolve, including when a query has repeated values', () => {
  for (const invalid of [undefined, null, '', ['listen'], ['listen', 'encourage'], {}, 'Listen', 'listen ', '__proto__', 'constructor', 'listen&draft=private']) {
    assert.equal(outreachAction(invalid), null);
    assert.equal(outreachPath(invalid), '/community/outreach');
  }
});

test('saving and completing are optional, independent and reversible', () => {
  for (const { slug } of outreachActions) {
    const id = outreachId(slug);
    assert.equal(id, 'outreach:' + slug);
    const saved = updateReading(emptyLibrary, { kind: 'saved', id, enabled: true });
    assert.deepEqual(saved, { ...emptyLibrary, saved: [id] });
    const both = updateReading(saved, { kind: 'completed', id, enabled: true });
    assert.deepEqual(normalizeLibrary(both), { ...saved, completed: [id] });
    assert.deepEqual(updateReading(both, { kind: 'completed', id, enabled: false }), saved);
    const done = updateReading(both, { kind: 'saved', id, enabled: false });
    assert.deepEqual(done, { ...emptyLibrary, completed: [id] });
    assert.deepEqual(updateReading(done, { kind: 'completed', id, enabled: false }), emptyLibrary);
  }
  const invalid = ['outreach:other', 'outreach:listen?draft=private', 'outreach:__proto__'];
  assert.deepEqual(normalizeLibrary({ saved: invalid, completed: invalid }), emptyLibrary);
});

test('invitation and manual clipboard fallback share the public action alone', async () => {
  const { copyInvitation, invitationPath } = await loadModule('../lib/community/invitations.ts', {
    '@/lib/community/events': await moduleUrl('../lib/community/events.ts'),
    '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
    '@/lib/community/outreach': outreach,
  });
  const origin = 'https://example.org';
  for (const { slug } of outreachActions) {
    const path = outreachPath(slug);
    const dirty = path + '&draft=private&completed=true&saved=1#notes';
    const copied = [];
    assert.deepEqual(await copyInvitation(dirty, origin, async value => copied.push(value)), { copied: true, manual: '' });
    assert.deepEqual(copied, [origin + path]);
    const fallback = await copyInvitation(dirty, origin, async () => { throw new Error('Clipboard unavailable'); });
    assert.deepEqual(fallback, { copied: false, manual: origin + path });
  }
  const invalid = invitationPath('/community/outreach?action=private&draft=secret');
  assert.ok(invalid === null || invalid === '/community/outreach');
});
