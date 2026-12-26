import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { copyReply, encourageLinks, loadEncouragement } = await loadModule('../lib/community/encourage.ts');
const open = { comments_enabled: true, reactions_enabled: true };
const post = (type, index) => ({
  id: '00000000-0000-0000-0000-' + String(index).padStart(12, '0'),
  type, status: 'approved', category: 'writing', title: 'Title ' + index, description: 'Excerpt ' + index,
  author_id: 'not-public', likes: index * 10, comments: index,
});

// Stub only the read-only methods this page needs. Verify filters even when
// returning deliberately malformed rows to exercise the response boundary.
function source({ testimony = [], talent = [], settings = open } = {}) {
  return async () => ({
    from(table) {
      const filters = {};
      const order = [];
      let columns, limit, single;
      return {
        select(value) { columns = value; return this; },
        eq(name, value) { filters[name] = value; return this; },
        order(name, options) { order.push([name, options.ascending]); return this; },
        limit(count) { limit = count; return this; },
        maybeSingle() { single = true; return this; },
        retry(enabled) {
          assert.equal(enabled, false);
          if (table === 'site_settings') {
            assert.deepEqual(filters, { id: 1 });
            assert.equal(columns, 'comments_enabled,reactions_enabled');
            assert.ok(single);
            return { data: settings, error: null };
          }
          assert.equal(table, 'posts');
          assert.equal(columns, 'id,status,type,title,category,description');
          assert.equal(filters.status, 'approved');
          assert.deepEqual(order, [['created_at', false], ['id', false]]);
          assert.equal(limit, 7);
          const data = { testimony, talent }[filters.type];
          if (data instanceof Error) throw data;
          if (data === 'offline') return { data: [post(filters.type, 1)], error: { message: 'Unavailable' } };
          return { data, error: null };
        },
      };
    },
  });
}

test('one approved post per category rotates daily at midnight UTC without ranking or activity data', async () => {
  const testimony = [1, 2, 3].map(id => post('testimony', id));
  const talent = [post('talent', 4)];
  const feed = source({ testimony, talent });
  const read = date => loadEncouragement(feed, new Date(date));
  const first = await read('2026-12-31T23:59:59.999Z');
  assert.deepEqual(await read('2026-12-31T00:00:00Z'), first);
  const next = await read('2027-01-01T00:00:00Z');
  assert.notEqual(first.testimony.post.id, next.testimony.post.id);
  assert.deepEqual(first.talent, next.talent);
  assert.deepEqual(await read('2027-01-03T00:00:00Z'), first);
  assert.deepEqual(Object.keys(first.talent.post).sort(), ['category', 'excerpt', 'id', 'title']);
  assert.equal(first.talent.post.excerpt, talent[0].description);
});

test('only approved matching posts and valid detail IDs reach the page', async () => {
  const row = post('testimony', 1);
  const invalid = [
    { ...row, status: 'pending' }, { ...row, status: 'rejected' }, { ...row, type: 'talent' },
    { ...row, id: row.id + '?draft=private' }, { ...row, title: ' ' }, { ...row, description: 4 }, null,
  ];
  const { testimony, talent } = await loadEncouragement(source({ testimony: invalid }));
  assert.deepEqual(testimony, { state: 'unavailable' });
  assert.deepEqual(talent, { state: 'empty' });
  const mixed = await loadEncouragement(source({ testimony: [...invalid, { ...row, description: 'word '.repeat(60) }] }));
  assert.ok(mixed.testimony.post.excerpt.endsWith('…'));
  assert.equal(mixed.testimony.post.id, row.id);
});

test('empty feeds, partial outages and client failures have distinct safe states', async () => {
  const empty = await loadEncouragement(source());
  assert.equal(empty.testimony.state, 'empty');
  assert.equal(empty.talent.state, 'empty');
  for (const failed of ['offline', new Error('offline'), null, {}]) {
    const partial = await loadEncouragement(source({ testimony: failed, talent: [post('talent', 4)] }));
    assert.equal(partial.testimony.state, 'unavailable');
    assert.equal(partial.talent.state, 'ready');
  }
  const outage = await loadEncouragement(async () => { throw new Error('network'); });
  assert.deepEqual(outage, { testimony: { state: 'unavailable' }, talent: { state: 'unavailable' }, settings: null });
});

test('comment and reaction links require confirmed settings and contain only the public post path and anchor', async () => {
  for (const settings of [open, { ...open, comments_enabled: false }, { ...open, reactions_enabled: false },
    { comments_enabled: false, reactions_enabled: false }, null, { comments_enabled: 'true' }]) {
    const result = await loadEncouragement(source({ settings, testimony: [post('testimony', 1)], talent: [post('talent', 2)] }));
    for (const type of ['testimony', 'talent']) {
      const row = result[type].post;
      const path = (type === 'testimony' ? '/testimonies/' : '/talents/') + row.id;
      assert.deepEqual(encourageLinks(type, row, result.settings), {
        detail: path,
        comment: settings?.comments_enabled === true ? path + '#encouragement' : null,
        react: settings?.reactions_enabled === true ? path + '#reactions' : null,
      });
    }
  }
});

test('copy is plain text only, leaves edits intact and offers a manual fallback', async () => {
  const text = 'My own words.\nThank you.';
  const writes = [];
  const write = async value => writes.push(value);
  assert.equal(await copyReply('   ', write), 'empty');
  assert.deepEqual(writes, []);
  assert.equal(await copyReply(text, write), 'copied');
  assert.deepEqual(writes, [text]);
  assert.equal(await copyReply(text, () => { throw new Error('blocked'); }), 'manual');
  assert.equal(await copyReply(text, async () => { throw new Error('denied'); }), 'manual');
});
