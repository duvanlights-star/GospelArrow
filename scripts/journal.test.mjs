import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '@supabase/supabase-js';
import { loadModule } from './load-module.mjs';

const { cleanPrayer, findEntries, samePrayer, readJournal, changeJournal } = await loadModule('../lib/journal/entries.ts');
const prayer = { title: 'Patience', body: 'Teach me to listen.', answered: false };
const create = { kind: 'new', prayer, id: 'one' };
const now = '2026-01-02T00:00:00Z';
const row = { ...prayer, id: create.id, user_id: 'a', revision: 1, created_at: now, updated_at: now };
const read = account => readJournal(account, new AbortController().signal);

// Use the SDK's real query builder with an isolated, in-memory transport. Each
// filter matters here because the transport does not enforce row-level security.
function fixture(rows, override) {
  const requests = [];
  const client = createClient('https://example.invalid', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (url, { method, body }) => {
        const { pathname, searchParams: params } = new URL(url);
        const fields = body && JSON.parse(body);
        requests.push({ method, params, fields });
        if (pathname !== '/rest/v1/prayer_entries') throw new Error('Unexpected request');
        if (override) return override();
        let matches = rows.filter(item => ['id', 'user_id', 'revision'].every(key =>
          !params.has(key) || params.get(key) === 'eq.' + item[key]));
        if (method === 'POST') {
          if (rows.some(item => item.id === fields.id)) return Response.json({ code: '23505' }, { status: 409 });
          matches = [{ ...fields, created_at: now, updated_at: now, revision: 1 }];
          rows.push(...matches);
        } else if (method === 'PATCH') {
          for (const item of matches) Object.assign(item, fields, { revision: item.revision + 1 });
        } else if (method === 'DELETE') {
          for (const item of matches) rows.splice(rows.indexOf(item), 1);
        } else if (method === 'GET') {
          const offset = Number(params.get('offset'));
          matches = matches.slice(offset, offset + Number(params.get('limit') ?? 100));
        } else throw new Error('Unexpected method');
        const columns = params.get('select').split(',');
        return Response.json(matches.map(item => Object.fromEntries(columns.map(key => [key, item[key]]))));
      },
    },
  });
  return { client, owner: 'a', requests };
}

test('only valid, trimmed prayer fields can be saved', () => {
  assert.deepEqual(cleanPrayer({ ...row, body: '  ' + prayer.body + '\n' }), prayer);
  const full = { ...prayer, title: 'x'.repeat(100), body: 'x'.repeat(4000) };
  assert.deepEqual(cleanPrayer(full), full);
  for (const change of [{ title: '  ' }, { body: '\n' }, { answered: 'no' }, { title: full.title + 'x' }, { body: full.body + 'x' }]) {
    assert.throws(() => cleanPrayer({ ...prayer, ...change }), /Invalid prayer/);
  }
});

test('temporary entries can be edited, answered, searched and removed without any account', async () => {
  const first = (await changeJournal(null, create)).entry;
  assert.ok(samePrayer(first, prayer));
  const second = (await changeJournal(null, { kind: 'edit', original: first, prayer: { ...prayer, title: 'Morning' } })).entry;
  const third = (await changeJournal(null, { kind: 'answer', original: second })).entry;
  assert.equal(first.title, 'Patience');
  assert.equal(second.answered, false);
  assert.equal(third.answered, true);
  assert.equal(third.revision, 3);
  const archive = [third, first];
  assert.deepEqual(findEntries(archive, '  mornING ', 'all'), [third]);
  assert.deepEqual(findEntries(archive, 'LISTEN', 'ongoing'), [first]);
  assert.deepEqual(findEntries(archive, '', 'answered'), [third]);
  assert.deepEqual(findEntries(archive, 'patience', 'answered'), []);
  assert.deepEqual(await changeJournal(null, { kind: 'delete', original: third }), { kind: 'deleted', id: first.id });
});

test('the dated archive pages through the owner’s rows only and can be cancelled', async () => {
  const rows = Array.from({ length: 102 }, (_, index) => ({ ...row, id: String(102 - index) }));
  const account = fixture([{ ...row, user_id: 'b' }, ...rows]);
  const result = await read(account);
  assert.deepEqual(result.map(item => item.id), rows.map(item => item.id));
  assert.ok(result.every(item => !('user_id' in item)));
  assert.equal(account.requests.length, 2);
  for (const { params } of account.requests) {
    assert.equal(params.get('order'), 'created_at.desc,id.desc');
    assert.equal(params.get('user_id'), 'eq.a');
  }
  await assert.rejects(readJournal(account, AbortSignal.abort()), { name: 'AbortError' });
  assert.equal(account.requests.length, 2);
});

test('new entries have explicit fields and status changes never write the text', async () => {
  const account = fixture([]);
  const first = (await changeJournal(account, { ...create, prayer: { ...row, user_id: 'b' } })).entry;
  const answered = (await changeJournal(account, { kind: 'answer', original: first })).entry;
  assert.equal(answered.answered, true);
  assert.deepEqual(account.requests[0].fields, { ...prayer, user_id: 'a', id: first.id });
  assert.deepEqual(account.requests[1].fields, { answered: true });
  const updated = (await changeJournal(account, { kind: 'edit', original: answered, prayer: { ...prayer, title: 'New' } })).entry;
  assert.deepEqual(await read(account), [updated]);
  assert.deepEqual(await changeJournal(account, { kind: 'delete', original: updated }), { kind: 'deleted', id: first.id });
  assert.deepEqual(await read(account), []);
  assert.ok(account.requests.every(({ params }) => !params.toString().includes(prayer.title)));
});

test('stale or cross-account changes cannot edit, answer or delete another entry', async () => {
  const rows = [{ ...row }, { ...row, id: 'two' }];
  const account = fixture(rows);
  const [original] = await read(account);
  const current = (await changeJournal(account, { kind: 'answer', original })).entry;
  for (const kind of ['answer', 'edit', 'delete']) {
    const change = { kind, original, prayer };
    assert.deepEqual(await changeJournal(account, change), { kind: 'conflict' });
    assert.deepEqual(await changeJournal({ ...account, owner: 'b' }, { ...change, original: current }), { kind: 'conflict' });
  }
  assert.deepEqual(rows, [{ ...row, revision: 2, answered: true }, { ...row, id: 'two' }]);
});

test('retrying a new prayer after a lost response never duplicates or overwrites it', async () => {
  const rows = [{ ...row }];
  const account = fixture(rows);
  assert.equal((await changeJournal(account, create)).kind, 'saved');
  const different = { ...create, prayer: { ...prayer, title: 'Edited' } };
  assert.deepEqual(await changeJournal(account, different), { kind: 'conflict' });
  assert.deepEqual(await changeJournal({ ...account, owner: 'b' }, create), { kind: 'conflict' });
  assert.deepEqual(rows, [row]);
});

test('foreign, incomplete or failed responses do not leak data or masquerade as an empty journal', async () => {
  for (const bad of [{ ...row, user_id: 'b' }, { ...row, revision: 0 }, { ...row, updated_at: null }]) {
    const account = fixture([], () => Response.json([bad]));
    await assert.rejects(read(account), { message: 'Invalid journal entry' });
    await assert.rejects(changeJournal(account, create), { message: 'Invalid journal entry' });
  }
  for (const failure of [
    () => Response.json({ code: '42501', message: prayer.body }, { status: 403 }),
    () => { throw new Error(prayer.title); },
  ]) {
    const account = fixture([], failure);
    await assert.rejects(read(account), { message: 'Journal unavailable' });
    await assert.rejects(changeJournal(account, create), { message: 'Save unconfirmed' });
    await assert.rejects(changeJournal(account, { kind: 'delete', original: row }), { message: 'Deletion unconfirmed' });
  }
});

test('journal reads bypass browser caching without changing unrelated requests', async t => {
  const { fetchWithTimeout } = await loadModule('../lib/supabase/fetch.ts');
  const endpoint = 'https://example.test/rest/v1/prayer_entries';
  const options = [];
  t.mock.method(globalThis, 'fetch', async (_input, init) => {
    options.push(init.cache);
    return new Response('[]');
  });
  await fetchWithTimeout(endpoint + '?select=id', { cache: 'force-cache' });
  await fetchWithTimeout(new URL(endpoint));
  await fetchWithTimeout(new Request(endpoint));
  await fetchWithTimeout('https://example.test/rest/v1/posts', { cache: 'default' });
  assert.deepEqual(options, ['no-store', 'no-store', 'no-store', 'default']);
});
