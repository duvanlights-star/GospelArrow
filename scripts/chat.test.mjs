import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { loadModule } from './load-module.mjs';

const { chatError, chatInsert, groupChannel, prayerChannel, replyTarget, roomMessages, watchRoom } = await loadModule('../lib/community/chat.ts');
const channels = ['fellowship', 'prayer-peace', 'prayer-gratitude', 'prayer-neighbours','study-mark','study-psalms','study-letters'];

function fakeRoom(respond) {
  const reads = [];
  const client = createClient('https://example.invalid', 'test-key', {
    auth: { persistSession: false },
    global: {
      fetch: async (url, init) => {
        const { pathname, searchParams } = new URL(url);
        const request = { table: pathname.split('/').pop(), query: searchParams, method: init.method, signal: init.signal };
        reads.push(request);
        return respond(request);
      },
    },
  });
  return { client, reads };
}

function message(channel, id, author, status = 'active') {
  return { id, channel, author_id: author, status, body: 'Original text', created_at: '2026-12-26T14:00:00Z' };
}

test('only published group slugs can open a prayer room', () => {
  assert.deepEqual(['peace', 'gratitude', 'neighbours'].map(prayerChannel), channels.slice(1,4));
  assert.deepEqual(['mark','psalms','letters'].map(slug => groupChannel(slug, 'study')), channels.slice(4));
  assert.equal(groupChannel('mark', 'prayer'), null);
  assert.equal(groupChannel('peace', 'study'), null);
  assert.equal(groupChannel('fellowship', 'study'), null);
  for (const slug of [null, undefined, 'fellowship', 'peace,gratitude', 'prayer-peace', 'unknown', ['peace']]) {
    assert.equal(prayerChannel(slug), null);
  }
});

test('history and public profiles are limited to active messages in the current room', async () => {
  for (const channel of channels) {
    const other = channels.find(item => item !== channel);
    const { client, reads } = fakeRoom(({ table }) => Response.json(table === 'community_messages' ? [
      { ...message(channel, 'second', 'reader'), reply_to: 'first' },
      message(channel, 'hidden', 'hidden-author', 'hidden'),
      message(other, 'elsewhere', 'other-author'),
      message(channel, 'first', 'writer'),
    ] : [{ id: 'writer', display_name: 'Sample' }]));
    const { signal } = new AbortController();
    const history = await roomMessages(client, channel, signal);
    assert.equal(history.error, null);
    assert.equal(history.replies, true);
    assert.deepEqual(history.messages.map(row => row.id), ['first', 'second']);
    assert.equal(history.messages[0].profile.display_name, 'Sample');
    assert.equal(history.messages[1].reply_to, 'first');
    assert.equal(history.messages[1].profile, null);
    assert.deepEqual(reads.map(row => row.table), ['community_messages', 'public_profiles']);
    assert.ok(reads.every(row => row.method === 'GET' && row.signal === signal));
    const query = reads[0].query;
    assert.equal(query.get('channel'), 'eq.' + channel);
    assert.equal(query.get('status'), 'eq.active');
    assert.equal(query.get('order'), 'created_at.desc');
    assert.equal(query.get('limit'), '50');
    assert.deepEqual(reads[1].query.get('id').slice(4, -1).split(',').sort(), ['reader', 'writer']);
  }
});

test('only an unmigrated Fellowship room can fall back to history without replies', async () => {
  const missing = () => Response.json({ code: '42703', message: 'column community_messages.reply_to does not exist' }, { status: 400 });
  const { client, reads } = fakeRoom(({ query }) => query.get('select').includes('reply_to') ? missing() : Response.json([]));
  const { signal } = new AbortController();
  assert.deepEqual(await roomMessages(client, 'fellowship', signal), { error: null, replies: false, messages: [] });
  assert.deepEqual(reads.map(row => row.query.get('channel')), ['eq.fellowship', 'eq.fellowship']);
  const group = await roomMessages(client, 'prayer-peace', signal);
  assert.ok(group.error);
  assert.deepEqual(group.messages, []);
  assert.equal(reads.length, 3);
  assert.equal(reads.at(-1).query.get('channel'), 'eq.prayer-peace');
});

test('a denied membership read never tries another room or discloses service details', async () => {
  const { client, reads } = fakeRoom(() => Response.json({ code: '42501', message: 'private detail' }, { status: 403 }));
  const history = await roomMessages(client, 'prayer-gratitude', new AbortController().signal);
  assert.equal(reads.length, 1);
  assert.ok(history.error);
  assert.doesNotMatch(history.error, /private detail/);
  assert.equal(history.replies, false);
  assert.deepEqual(history.messages, []);
});

test('malformed rows and reads cancelled by a room switch stop before the profile lookup', async () => {
  for (const cancelled of [false, true]) {
    const controller = new AbortController();
    const { client, reads } = fakeRoom(() => {
      const row = message('prayer-peace', 'sample', 'writer');
      if (cancelled) controller.abort();
      else row.created_at = 'unknown';
      return Response.json([row]);
    });
    const result = await roomMessages(client, 'prayer-peace', controller.signal);
    assert.ok(result.error);
    assert.deepEqual(result.messages, []);
    assert.equal(reads.length, 1);
  }
});

test('replies store only the draft and its relationship to another visible message in this room', () => {
  for (const channel of channels) {
    const rows = [
      { ...message(channel, 'visible', 'writer'), profile: { display_name: 'Sample' } },
      message(channel, 'own', 'me'),
      message(channel, 'hidden', 'writer', 'hidden'),
      message(channels.find(item => item !== channel), 'elsewhere', 'writer'),
    ];
    const draft = '  Thank you for sharing.  ';
    const expected = { channel, author_id: 'me', body: draft.trim() };
    assert.deepEqual(chatInsert(channel, 'me', draft, rows, null), expected);
    assert.deepEqual(chatInsert(channel, 'me', draft, rows, 'visible'), { ...expected, reply_to: 'visible' });
    for (const unavailable of ['own', 'hidden', 'elsewhere', 'deleted']) {
      assert.equal(replyTarget(rows, channel, 'me', unavailable), undefined);
      assert.equal(chatInsert(channel, 'me', draft, rows, unavailable), null);
    }
    assert.equal(chatInsert(channel, 'me', draft, [], 'visible'), null);
    assert.equal(chatInsert(channel, 'me', ' ', rows, null), null);
    assert.equal(chatInsert(channel, 'me', 'x'.repeat(501), rows, null), null);
  }
  assert.match(chatError({ message: 'chat_reply_unavailable' }), /original message/i);
  assert.match(chatError({ message: 'chat_rate_limit_short' }), /few seconds/);
  assert.match(chatError({ message: 'chat_rate_limit_minute' }), /minute/);
});

test('room subscriptions refresh through scoped reads on reconnect and ignore late events after leaving', () => {
  for (const channel of channels) {
    let update, status, removed;
    const refreshes = [], states = [];
    const subscription = {
      on(event, spec, callback) {
        assert.equal(event, 'postgres_changes');
        assert.equal(spec.table, 'community_messages');
        assert.equal(spec.filter, 'channel=eq.' + channel);
        update = callback;
        return this;
      },
      subscribe(callback) { status = callback; return this; },
    };
    const client = {
      channel: name => { assert.ok(name.includes(channel)); return subscription; },
      removeChannel: value => { removed = value; },
    };
    const leave = watchRoom(client, channel, 'sample', (...args) => refreshes.push(args), value => states.push(value));
    status('SUBSCRIBED');
    update({ new: { body: 'not rendered' } });
    status('CHANNEL_ERROR');
    status('SUBSCRIBED');
    leave();
    update({});
    status('SUBSCRIBED');
    assert.equal(removed, subscription);
    assert.deepEqual(states, [true, false, true]);
    assert.deepEqual(refreshes, [[], [], []]);
  }
});
