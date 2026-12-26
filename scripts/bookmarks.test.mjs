import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { loadModule, moduleUrl } from './load-module.mjs';

const { savedPosts } = await loadModule('../lib/posts/bookmarks.ts');
const { emptyLibrary, updateReading, normalizeLibrary } = await loadModule('../lib/learn/library.ts');
const { changeAccountLibrary } = await loadModule('../lib/learn/account-library.ts', {
  '@/lib/learn/library': await moduleUrl('../lib/learn/library.ts'),
});
const uuid = n => '00000000-0000-0000-0000-' + String(n).padStart(12, '0');
const id = 'post:' + uuid(1);
const saved = updateReading(emptyLibrary, { kind:'saved', enabled:true, id });
const mock = fn => createClient('https://example.test', 'test', {
  auth:{ persistSession:false, autoRefreshToken:false }, global:{ fetch:fn },
});

test('bookmarks contain only UUIDs, never post snapshots or completed activity', () => {
  assert.deepEqual(saved.saved, [id]);
  assert.deepEqual(normalizeLibrary({ saved: [id,id,'post:private',id + '?title=test',id + '#draft'], completed:[id] }), saved);
  assert.deepEqual(updateReading(saved, { kind:'saved', enabled:false, id }), emptyLibrary);
  assert.throws(() => updateReading(saved, {kind:'completed', id, enabled:true}));
});

test('approved posts resolve in bookmark order, with unavailable rows kept removable and unrelated data discarded', async () => {
  let calls = 0;
  const client = mock(async input => {
    const url = new URL(input);
    calls++;
    assert.equal(url.pathname, '/rest/v1/posts');
    assert.equal(url.searchParams.get('select'), 'id,type,title,status');
    assert.equal(url.searchParams.get('status'), 'eq.approved');
    assert.ok(url.href.length < 1800);
    const sample = { title:'A gift', type:'talent', status:'approved', extra:'excluded' };
    return Response.json([
      {...sample,id:uuid(1)}, {...sample,id:uuid(3),type:'testimony'}, {...sample,id:uuid(2),status:'pending'},
      {...sample,id:uuid(4),type:'other'}, {...sample,id:uuid(5),title:''}, {...sample,id:uuid(99)},
    ]);
  });
  const ids = [3,2,1,1,4,5,...Array.from({ length:36 }, (_,i) => i+6)].map(uuid);
  const links = await savedPosts(client, ids, new AbortController().signal);
  assert.equal(calls, 2);
  assert.deepEqual(links.map(row => row.id), [...new Set(ids)]);
  assert.deepEqual(links[0].post,{ id:uuid(3), type:'testimony', title:'A gift' });
  assert.equal(links.filter(row => row.post).length,2);
  assert.equal(links[1].post,undefined);
});

test('failed or cancelled bookmark lookups cannot be mistaken for deleted posts', async () => {
  let calls = 0;
  const client = mock(async () => { calls++; return new Response('unavailable',{ status:503 }); });
  const controller = new AbortController();
  await assert.rejects(savedPosts(client,[uuid(1)],controller.signal),/Cannot load/);
  controller.abort();
  await assert.rejects(savedPosts(client,[uuid(1)],controller.signal),{name:'AbortError'});
  assert.equal(calls,1);
});

test('the account write combines guide progress and post IDs with a revision check and preserves memberships', async () => {
  let request;
  const client = mock(async (input,init) => {
    request = { url:new URL(input), body:JSON.parse(init.body), method:init.method };
    return Response.json([{ revision:8 }]);
  });
  const next = await changeAccountLibrary(client, uuid(9), {state:saved,revision:7}, {kind:'completed',id:'week:come-and-see:1',enabled:true});
  assert.equal(request.method,'PATCH');
  assert.equal(request.url.searchParams.get('user_id'),'eq.' + uuid(9));
  assert.equal(request.url.searchParams.get('revision'),'eq.7');
  assert.deepEqual(request.body, {saved:[id],completed:['week:come-and-see:1'],focus:'explore',large_text:false, revision:8});
  assert.deepEqual(next.state.saved,[id]);
  assert.equal(next.revision,8);
});
