import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const contentUrl = await moduleUrl('../lib/learn/content.ts');
const defaultsUrl = await moduleUrl('../lib/learn/defaults.ts', { '@/lib/learn/content': contentUrl });
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const scheduleUrl = await moduleUrl('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const guidanceUrl = await moduleUrl('../lib/learn/guidance.ts');
const { mergePublishedLearnContent } = await import(contentUrl);
const { defaultLearnLessons, defaultLearnPeople } = await import(defaultsUrl);
const { readingDiscussion } = await loadModule('../components/community/readingDiscussion.ts', {
  '@/lib/learn/defaults': defaultsUrl,
  '@/lib/learn/devotions': devotionsUrl,
  '@/lib/learn/guidance': guidanceUrl,
  '@/lib/learn/reading-schedule': scheduleUrl,
});

// Exercise the real loader with an in-memory RPC. No credentials, account,
// network, persistent cache or database are needed.
const sdkUrl = 'data:text/javascript;base64,' + Buffer.from(`
  export const mock = {};
  export function createClient(_url, _key, options) {
    const request = mock.last = { options };
    return {
      rpc(name, args) { Object.assign(request, {name, args}); return this; },
      select(columns) { request.columns = columns; return this; },
      abortSignal(signal) { request.signal = signal; return mock.reply(); },
    };
  }
`).toString('base64');
const { mock } = await import(sdkUrl);
const { getLearnLessons, getPublishedLessons, getPublishedLearnRows } = await loadModule('../lib/learn/lessons-server.ts', {
  '"server-only"': '"data:text/javascript,export{}"',
  '"react"': '"data:text/javascript,export const cache=fn=>fn"',
  '@supabase/supabase-js': sdkUrl,
  '@/lib/learn/content': contentUrl,
  '@/lib/learn/defaults': defaultsUrl,
});
const lessons = defaultLearnLessons();
const gospel = lessons.find(lesson => lesson.slug === 'gospel');
const date = new Date('2026-09-20T12:00:00Z');

function row(item, kind = 'lesson') {
  return { kind, slug: item.slug, sort_order: item.sortOrder, status: 'published', is_archived: false, published_content: item };
}

test('a confirmed empty catalogue preserves the six stable chapters without reading a user session', async () => {
  mock.reply = () => ({ data: [], error: null });
  assert.deepEqual(await getPublishedLessons(), lessons);
  const { name, args, columns, options } = mock.last;
  assert.equal(name, 'get_published_learn_content');
  assert.deepEqual(args, { requested_kind: 'lesson' });
  assert.deepEqual(columns.split(',').sort(), ['is_archived', 'kind', 'published_content:content', 'slug', 'sort_order', 'status']);
  assert.equal(options.auth.persistSession, false);
  assert.equal(options.auth.autoRefreshToken, false);
});

test('errors and malformed responses cannot silently restore archived lessons or their discussion prompts', async () => {
  const fallback = readingDiscussion(undefined, [], date);
  for (const reply of [
    () => { throw new Error('RPC unavailable'); },
    () => Promise.reject(new Error('Connection interrupted')),
    () => ({ data: [], error: { code: 'timeout' } }),
    () => ({ data: null, error: null }),
    () => ({ data: {}, error: null }),
    () => ({ data: [null], error: null }),
    () => ({ data: [row({ ...gospel, sections: [null] })], error: null }),
    () => ({ data: [row({ ...gospel, scripture: [42] })], error: null }),
  ]) {
    mock.reply = reply;
    assert.equal(await getPublishedLessons(), null);
    const available = await getLearnLessons();
    assert.deepEqual(available, []);
    assert.deepEqual(readingDiscussion('lesson:gospel', available, date), { ...fallback, context: 'unavailable' });
  }
});

test('a stalled transport is aborted and cannot prevent a fresh retry', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  mock.reply = () => new Promise(() => {});
  const pending = getPublishedLessons();
  const { signal } = mock.last;
  assert.equal(signal.aborted, false);
  context.mock.timers.tick(2500);
  assert.equal(signal.aborted, true);
  assert.equal(await pending, null);
  mock.reply = () => ({ data: [], error: null });
  assert.deepEqual(await getPublishedLessons(), lessons);
  context.mock.timers.tick(2500);
  assert.equal(mock.last.signal.aborted, false);
});

test('only the last published text and order survive a pending edit, and archive signals take precedence', async () => {
  const draft = { ...gospel, title: 'Unpublished', scripture: ['Psalm 51'], sortOrder: 500 };
  const pending = { ...row(gospel), status: 'draft', content: draft, sort_order: draft.sortOrder };
  mock.reply = () => ({ data: [pending], error: null });
  assert.deepEqual(await getPublishedLessons(), lessons);
  assert.deepEqual(mergePublishedLearnContent([], [{ ...pending, published_content: null }]), []);
  assert.deepEqual(mergePublishedLearnContent([], [{ status: 'draft', content: draft, slug: draft.slug }]), []);
  for (const archive of [{ is_archived: true }, { status: 'archived', published_content: null }]) {
    mock.reply = () => ({ data: [{ ...pending, ...archive }], error: null });
    const available = await getLearnLessons();
    assert.deepEqual(available, lessons.filter(item => item.slug !== gospel.slug));
    assert.equal(readingDiscussion('lesson:gospel', available, date).context, 'unavailable');
  }
});

test('published changes keep the same reading ID without reusing the original passage question', async () => {
  const edited = { ...gospel, scripture: ['Psalm 51'] };
  mock.reply = () => ({ data: [row(edited)], error: null });
  const selection = readingDiscussion('lesson:gospel', await getLearnLessons(), date);
  assert.equal(selection.id, 'lesson:gospel');
  assert.equal(selection.passage, 'Psalm 51');
  assert.notEqual(selection.question, readingDiscussion(selection.id, lessons, date).question);
});

test('each gallery keeps its own stories, references and opt-in video IDs and respects archived overrides', async () => {
  for (const kind of ['figure', 'messenger']) {
    const people = defaultLearnPeople(kind + 's');
    const rows = people.map(person => row(person, kind));
    for (const person of people) {
      assert.ok(person.scriptures.length);
      if (person.videoId) assert.match(person.videoId, /^[a-zA-Z0-9_-]{11}$/);
    }
    mock.reply = () => ({ data: rows, error: null });
    assert.deepEqual(mergePublishedLearnContent([], await getPublishedLearnRows(kind)), people);
    assert.equal(await getPublishedLearnRows('lesson'), null);
    rows[0] = { ...rows[0], status: 'archived', is_archived: true, published_content: null };
    assert.deepEqual(mergePublishedLearnContent(people, await getPublishedLearnRows(kind)), people.slice(1));
    mock.reply = () => ({ data: null, error: { code: 'offline' } });
    assert.equal(await getPublishedLearnRows(kind), null);
  }
});
