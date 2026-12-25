import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { loadModule } from './load-module.mjs';
import { collect, validate, tables, seal, recover } from './recovery.mjs';

const env = { NEXT_PUBLIC_SUPABASE_URL: 'https://pflwgjfflbhaszsfejqv.supabase.co', SUPABASE_SECRET_KEY: 'synthetic-only-test-credential' };
const sample = { id: '1', name: 'sample.png', metadata: { size: 3, mimetype: 'image/png' } };
async function fixture(url, init) {
  assert.equal(init.redirect, 'error');
  assert.equal(url.origin, env.NEXT_PUBLIC_SUPABASE_URL);
  if (url.pathname.startsWith('/storage/v1/object/list/')) {
    const { prefix } = JSON.parse(init.body);
    return Response.json(prefix ? [sample] : [{ name: 'first', id: null }]);
  }
  if (url.pathname.includes('/object/authenticated/')) return new Response('foo');
  const posts = url.pathname.endsWith('/posts');
  const offset = Number(url.searchParams.get('offset'));
  const count = posts ? 251 : 1;
  const page = Array.from({ length: Math.min(250, count - offset) }, (_, n) =>
    ({ id: n + offset + 1, profile_id: 'sample', user_id: 'sample', post_id: 'p', type: 'like' }));
  return Response.json(page, { headers: { 'content-range': offset + '-' + (offset + page.length - 1) + '/' + count } });
}

test('recovery copies cover the same application tables as the scheduled typed snapshot', async () => {
  const sql = await readFile(new URL('../supabase/operations.sql', import.meta.url), 'utf8');
  assert.deepEqual(Array.from(sql.matchAll(/from public\.(\w+) r\)/g), match => match[1]), tables);
  assert.match(sql, /revoke all on schema gospelarrow_recovery from public, anon, authenticated, service_role/);
  assert.match(sql, /if not public\.is_admin\(\) then raise insufficient_privilege/);
  assert.match(sql, /jsonb_populate_recordset/);
  assert.doesNotMatch(sql, /delete from public\.|auth\.users|auth\.sessions/i);
  assert.ok(sql.indexOf('if recovered is distinct') < sql.indexOf('delete from gospelarrow_recovery'));
});

test('export follows table pagination and nested image folders, preserving image bytes', async () => {
  const archive = await collect(env, fixture);
  assert.equal(archive.tables.posts.length, 251);
  for (const list of Object.values(archive.storage)) {
    assert.equal(list[0].name, 'first/sample.png');
    assert.equal(list[0].content, 'Zm9v');
  }
  assert.ok(!JSON.stringify(archive).includes(env.SUPABASE_SECRET_KEY));
  archive.storage['post-images'][0].content = 'YmFy';
  assert.throws(() => validate(archive));
});

test('incomplete or duplicated rows, broken buckets and untrusted destinations stop a backup', async () => {
  const archive = await collect(env, fixture);
  archive.tables.posts[250].id = 1;
  assert.throws(() => validate(archive));
  archive.tables.posts.pop();
  assert.throws(() => validate(archive));
  await assert.rejects(collect(env, async () => new Response(null, { status: 503 })));
  await assert.rejects(collect(env, async (url, init) =>
    url.pathname.startsWith('/storage/') ? new Response(null, { status: 403 }) : fixture(url, init)));
  let called = false;
  await assert.rejects(collect({ ...env, NEXT_PUBLIC_SUPABASE_URL: 'https://example.invalid' }, async () => { called = true; }));
  assert.equal(called, false);
});

test('Windows recovery uses current-user encryption and rejects unreadable data', { skip: process.platform !== 'win32' }, async () => {
  const archive = await collect(env, fixture);
  const bytes = seal(archive);
  assert.deepEqual(recover(bytes), archive);
  assert.throws(() => recover(bytes.subarray(0, 100)));
});

test('admin health never marks overdue, paused or unknown recovery as current', async () => {
  const { recoveryState } = await loadModule('../lib/monitoring/recovery.ts');
  const now = Date.parse('2026-12-10T09:00:00Z');
  const state = { lastSnapshot: '2026-12-10T02:15:00Z', scheduled: true, copies: 4, errors24h: 2 };
  assert.equal(recoveryState(state, now).status, 'On schedule');
  assert.equal(recoveryState(state, now + 86400000 * 2).status, 'Snapshot overdue');
  assert.equal(recoveryState({ ...state, scheduled: false }, now).status, 'Schedule inactive');
  assert.equal(recoveryState({ ...state, lastSnapshot: null }, now).status, 'No verified snapshot');
  assert.equal(recoveryState({ ...state, copies: -1 }, now), null);
  assert.equal(recoveryState(null), null);
});
