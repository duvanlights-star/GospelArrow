import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule, moduleUrl } from './load-module.mjs';
const { readGroups, setGroup } = await loadModule('../lib/community/membership.ts', {
  '@/lib/community/chat': await moduleUrl('../lib/community/chat.ts'),
});
const eventsUrl = await moduleUrl('../lib/community/events.ts');
const { upcomingEvents } = await import(eventsUrl);
const { invitationPath } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/events': eventsUrl,
  '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
});
const { emptyLibrary, updateReading, normalizeLibrary } = await loadModule('../lib/learn/library.ts');
const owner = 'test-owner';
const calendar = upcomingEvents(new Date('2026-12-26T14:00:00Z'));

test('membership reads request only the current reader’s group IDs and deny malformed results', async () => {
  let response = { data: null, error: null };
  const client = {
    from(table) { assert.equal(table, 'reading_library'); return this; },
    select(field) { assert.equal(field, 'prayer_groups'); return this; },
    eq(field, id) { assert.equal(field, 'user_id'); assert.equal(id, owner); return this; },
    maybeSingle() { return this; },
    retry(flag) { assert.equal(flag, false); return response; },
  };
  assert.deepEqual(await readGroups(client, owner), []);
  response = { data: { prayer_groups: ['prayer-peace','prayer-peace'] } };
  assert.deepEqual(await readGroups(client, owner), ['prayer-peace']);
  for (const bad of [null, 'prayer-peace', ['fellowship'], ['prayer-peace', 1]]) {
    response = { data: { prayer_groups: bad } };
    await assert.rejects(readGroups(client, owner));
  }
  response = { error: { code: '42501' } };
  await assert.rejects(readGroups(client, owner));
});

test('joining and leaving one group never replaces the other groups', async () => {
  const groups = new Set();
  const client = {
    rpc(fn, params) {
      assert.equal(fn, 'set_prayer_group');
      assert.deepEqual(Object.keys(params).sort(), ['p_channel','p_join','p_owner']);
      assert.equal(params.p_owner, owner);
      if (params.p_join) groups.add(params.p_channel);
      else groups.delete(params.p_channel);
      return { data: [...groups] };
    },
  };
  for (const { group } of calendar) {
    await setGroup(client, owner, group, true);
    assert.ok((await setGroup(client, owner, group, true)).includes('prayer-' + group));
  }
  assert.equal(groups.size, 3);
  assert.deepEqual((await setGroup(client, owner, 'peace', false)).sort(), ['prayer-gratitude','prayer-neighbours']);
  await assert.rejects(setGroup(client, owner, 'elsewhere', true), /Invalid group/);
  await assert.rejects(setGroup(client, '', 'peace', true), /Invalid group/);
  await assert.rejects(setGroup({ rpc: () => ({ data: [] }) }, owner, 'peace', true), /verify membership/);
  await assert.rejects(setGroup({ rpc: () => ({ error: { code: '42501' } }) }, owner, 'peace', true), /restricted/);
});

test('event saves and journey progress remain separate and never grant group membership', () => {
  let state = updateReading(emptyLibrary, { kind: 'saved', id: 'lesson:gospel', enabled: true });
  for (const { group, date } of calendar) {
    const id = 'event:' + group + ':' + date;
    state = updateReading(state, { kind: 'saved', id, enabled: true });
    state = updateReading(state, { kind: 'completed', id: 'journey:' + group + ':2', enabled: true });
    assert.throws(() => updateReading(state, { kind: 'completed', id, enabled: true }));
    assert.throws(() => updateReading(state, { kind: 'saved', id: 'prayer-' + group, enabled: true }));
  }
  assert.deepEqual(normalizeLibrary({ ...state, prayer_groups: ['prayer-peace'] }), state);
  assert.equal(state.saved.length, 4);
  assert.equal(state.completed.length, 3);
  for (const id of state.saved.slice(0, 3)) state = updateReading(state, { kind: 'saved', id, enabled: false });
  assert.deepEqual(state.saved, ['lesson:gospel']);
  assert.equal(state.completed.length, 3);
  assert.deepEqual(updateReading(state, { kind: 'reset' }), emptyLibrary);
});

test('prayer group invitations retain only an approved room, removing drafts and account data', () => {
  for (const { group } of calendar) {
    const path = '/community/groups?group=' + group;
    assert.equal(invitationPath(path + '&owner=example&draft=private&status=joined#member'), path);
  }
  assert.equal(invitationPath('/community/groups?group=unknown'), '/community/groups');
  assert.equal(invitationPath('/community/events?event=peace&date=2026-02-31&token=secret'), '/community/events');
});

test('study access uses only study memberships and refuses mismatched room results', async () => {
  const client = {
    from(table) { assert.equal(table, 'reading_library'); return this; },
    select(field) { assert.equal(field, 'study_groups'); return this; },
    eq(key,value) { assert.equal(key, 'user_id'); assert.equal(value, owner); return this; },
    maybeSingle() { return this; },
    retry(flag) { assert.equal(flag, false); return { data: { study_groups: ['study-mark'] } }; },
    rpc(fn, params) {
      assert.equal(fn, 'set_study_group');
      assert.deepEqual(params, { p_owner: owner, p_channel: 'study-letters', p_join: params.p_join });
      return { data: params.p_join ? ['study-mark','study-letters'] : ['study-mark'] };
    },
  };
  assert.deepEqual(await readGroups(client, owner, 'study'), ['study-mark']);
  assert.deepEqual(await setGroup(client, owner, 'letters', true, 'study'), ['study-mark','study-letters']);
  assert.deepEqual(await setGroup(client, owner, 'letters', false, 'study'), ['study-mark']);
  await assert.rejects(setGroup(client, owner, 'peace', true, 'study'), /Invalid group/);
  client.rpc = () => ({ data: ['prayer-peace'] });
  await assert.rejects(setGroup(client, owner, 'mark', true, 'study'), /verify membership/);
});
