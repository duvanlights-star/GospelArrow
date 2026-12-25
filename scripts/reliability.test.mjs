import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { loadModule, moduleUrl } from './load-module.mjs';

const { effectiveAccountStatus } = await loadModule('../lib/account/status.ts');
const activityUrl = await moduleUrl('../lib/posts/activity.ts');
const { postActivityQueries } = await import(activityUrl);
const { loadPublicPosts, loadHomePosts, loadHomepageFeaturedPost } = await loadModule('../lib/posts/public.ts', {
  '@/lib/posts/activity': activityUrl,
});
const { communityConfig, discordId, discordInvite } = await loadModule('../lib/discord/community.ts');
const { safeLoginDestination } = await loadModule('../lib/auth/destination.ts');
const { normalizePublicInfo } = await loadModule('../lib/site-public-info.ts');
const chatPreference = await loadModule('../lib/discord/chat-preference.ts');
const revisionSql = await readFile(new URL('../supabase/post-revision-workflow.sql', import.meta.url), 'utf8');
const learnSql = await readFile(new URL('../supabase/learn-content.sql', import.meta.url), 'utf8');
const staffPermissionsSql = await readFile(new URL('../supabase/staff-permissions.sql', import.meta.url), 'utf8');
const newsManagementSql = await readFile(new URL('../supabase/news-feed-management.sql', import.meta.url), 'utf8');
const securityHardeningSql = await readFile(new URL('../supabase/security-hardening.sql', import.meta.url), 'utf8');
const apiSecurityHardeningSql = await readFile(new URL('../supabase/api-security-hardening.sql', import.meta.url), 'utf8');
const communityChatSource = await readFile(new URL('../components/community/CommunityChat.tsx', import.meta.url), 'utf8');
const learnManagerSource = await readFile(new URL('../components/admin/LearnContentManager.tsx', import.meta.url), 'utf8');
const newsManagerSource = await readFile(new URL('../components/admin/NewsFeedManager.tsx', import.meta.url), 'utf8');
const announcementSource = await readFile(new URL('../lib/discord/announcements.ts', import.meta.url), 'utf8');
const requestSecurity = await loadModule('../lib/security/request.ts');
const learnUrl = await moduleUrl('../lib/learn/content.ts');
const learnContent = await import(learnUrl);
const { defaultLearnLessons, defaultLearnPeople } = await loadModule('../lib/learn/defaults.ts', { '@/lib/learn/content': learnUrl });
const { scriptureHref, featuredVerses } = await loadModule('../lib/learn/scripture.ts');
const devotionUrl = await moduleUrl('../lib/learn/devotions.ts');
const { devotions, readingPlans } = await import(devotionUrl);
const { dailyReading, planReading, planHref } = await loadModule('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionUrl });
const libraryUrl = await moduleUrl('../lib/learn/library.ts');
const { guestLibraryKey, emptyLibrary, normalizeLibrary, updateReading, loadGuestLibrary, changeGuestLibrary, recommendations } = await import(libraryUrl);
const { initialVersion, readAccountLibrary, changeAccountLibrary } = await loadModule('../lib/learn/account-library.ts', {
  '@/lib/learn/library': libraryUrl,
});
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage, devotionVerse } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});
const now = Date.parse('2026-09-20T12:00:00Z');

test('sign-in keeps local destinations and falls back safely for invalid or recursive destinations', () => {
  for (const dest of ['/community', '/submit?type=testimony', '/profile#account-appeal', '/my-submissions', '/learn?lesson=gospel', '/posts/story-1']) {
    assert.equal(safeLoginDestination(dest), dest);
  }
  for (const dest of [undefined, '', '//example.org', 'https://example.org', '/\\example.org', '/%2fother', '/auth/callback', '/login?next=/login', '/api/health', '/../login']) {
    assert.equal(safeLoginDestination(dest), '/');
  }
});

test('public contact requires an explicit address and never infers it from an account', () => {
  assert.equal(normalizePublicInfo(null).contact_email, '');
  assert.equal(normalizePublicInfo({ email: 'private@example.org' }).contact_email, '');
  assert.equal(normalizePublicInfo({ contact_email: '  team@example.org  ' }).contact_email, 'team@example.org');
  assert.equal(normalizePublicInfo({ contact_email: 'team@example.org?cc=another@example.org' }).contact_email, '');
});

test('chat auto-loading is off during server rendering', () => {
  assert.equal(chatPreference.getServerChatAutoLoad(), false);
  assert.equal(chatPreference.getChatAutoLoad(), false);
});

test('chat remembers opt-in, notifies subscribers, and allows revocation', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const values = new Map([['unrelated-preference', 'keep']]);
  const fakeWindow = new EventTarget();
  fakeWindow.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  Object.defineProperty(globalThis, 'window', { configurable: true, value: fakeWindow });
  try {
    assert.equal(chatPreference.getChatAutoLoad(), false);
    let changes = 0;
    const unsubscribe = chatPreference.subscribeChatAutoLoad(() => changes++);
    chatPreference.setChatAutoLoad(true);
    assert.equal(chatPreference.getChatAutoLoad(), true);
    assert.equal(values.get('gospelarrow-chat-auto-load'), 'true');
    assert.equal(chatPreference.getServerChatAutoLoad(), false);
    assert.equal(changes, 1);
    values.delete('gospelarrow-chat-auto-load');
    fakeWindow.dispatchEvent(Object.assign(new Event('storage'), { key: 'gospelarrow-chat-auto-load' }));
    assert.equal(chatPreference.getChatAutoLoad(), false);
    assert.equal(changes, 2);
    fakeWindow.dispatchEvent(Object.assign(new Event('storage'), { key: 'unrelated-preference' }));
    assert.equal(changes, 2);
    values.set('gospelarrow-chat-auto-load', 'invalid');
    assert.equal(chatPreference.getChatAutoLoad(), false);
    chatPreference.setChatAutoLoad(false);
    assert.equal(values.has('gospelarrow-chat-auto-load'), false);
    assert.equal(values.get('unrelated-preference'), 'keep');
    unsubscribe();
    const before = changes;
    fakeWindow.dispatchEvent(new Event('gospelarrow:chat-auto-load'));
    fakeWindow.dispatchEvent(Object.assign(new Event('storage'), { key: null }));
    assert.equal(changes, before);
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else delete globalThis.window;
  }
});

test('chat remains usable and revocable when browser storage is blocked', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const fakeWindow = new EventTarget();
  Object.defineProperty(fakeWindow, 'localStorage', { get() { throw new Error('Storage blocked'); } });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: fakeWindow });
  try {
    chatPreference.setChatAutoLoad(true);
    assert.equal(chatPreference.getChatAutoLoad(), true);
    chatPreference.setChatAutoLoad(false);
    assert.equal(chatPreference.getChatAutoLoad(), false);
    // Reads may succeed even when writes fail (for example, a full quota).
    const readOnlyWindow = new EventTarget();
    readOnlyWindow.localStorage = {
      getItem: () => null,
      setItem() { throw new Error('Quota exceeded'); },
      removeItem() { throw new Error('Storage read-only'); },
    };
    Object.defineProperty(globalThis, 'window', { configurable: true, value: readOnlyWindow });
    chatPreference.setChatAutoLoad(true);
    assert.equal(chatPreference.getChatAutoLoad(), true);
    chatPreference.setChatAutoLoad(false);
    assert.equal(chatPreference.getChatAutoLoad(), false);
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else delete globalThis.window;
  }
});

test('suspensions expire at the boundary without an admin visiting the site', () => {
  assert.equal(effectiveAccountStatus('suspended', '2026-09-20T12:00:00Z', now), 'active');
  assert.equal(effectiveAccountStatus('suspended', '2026-09-19T12:00:00Z', now), 'active');
  assert.equal(effectiveAccountStatus('suspended', '2026-09-21T12:00:00Z', now), 'suspended');
});
test('indefinite, invalid, muted and disabled restrictions do not auto-expire', () => {
  for (const until of [null, '', 'invalid']) assert.equal(effectiveAccountStatus('suspended', until, now), 'suspended');
  for (const status of ['muted', 'disabled']) assert.equal(effectiveAccountStatus(status, '2020-01-01', now), status);
});

test('live post counts use the reaction composite key and request no member data', async () => {
  const requests = [];
  const supabase = createClient('https://example.invalid', 'test-key', {
    global: {
      fetch: async (url, init) => {
        const { pathname, searchParams } = new URL(url);
        requests.push([init.method, pathname.split('/').pop(), searchParams.get('select'),
          searchParams.get('post_id'), searchParams.get('type')]);
        return new Response(null, { headers: { 'Content-Range': '*/0' } });
      },
    },
  });
  const counts = await Promise.all(postActivityQueries(supabase, 'sample'));
  assert.deepEqual(counts.map(result => result.count), [0, 0, 0]);
  assert.deepEqual(requests, [
    ['HEAD', 'reactions', 'post_id', 'eq.sample', 'eq.like'],
    ['HEAD', 'reactions', 'post_id', 'eq.sample', 'eq.pray'],
    ['HEAD', 'comments', 'id', 'eq.sample', null],
  ]);
});

function post(id, type = 'talent') {
  return { id: `${type}-${id}`, type, title: `Post ${id}`, description: 'Example post', category: 'prayer',
    author_id: 'sample', author_name: 'Community member', youtube_video_id: null, image_path: null,
    created_at: '2026-09-20T12:00:00Z', likes: '3', prayers: '2', comments: '1' };
}
test('a failed community feed leaves the other listing available on the home page', async () => {
  const { talentsResult, testimoniesResult } = await loadHomePosts({
    rpc: async (_, { post_type }) => post_type === 'talent'
      ? { data: null, error: { message: 'unavailable' } }
      : { data: [post(1, 'testimony')], error: null },
  });
  assert.ok(talentsResult.error);
  assert.equal(testimoniesResult.items.length, 1);
  assert.equal(testimoniesResult.error, null);
});
test('malformed public results keep the current page retryable', async () => {
  for (const data of [null, {}, [null], [post(1, 'testimony')], [{ ...post(1), comments: 'unknown' }]]) {
    const result = await loadPublicPosts({ rpc: async () => ({ error: null, data }) }, 'talent', 24);
    assert.ok(result.error);
    assert.equal(result.nextOffset, 24);
    assert.deepEqual(result.items, []);
  }
});
test('featured post is optional and its counts are normalised', async () => {
  const featured = (data) => loadHomepageFeaturedPost({ rpc: async () => ({ error: null, data }) });
  assert.equal(await featured(null), null);
  assert.equal(await featured({}), null);
  assert.equal((await featured(post(4))).likes, 3);
});
test('Home independently fetches testimonies even with six newer talents', async () => {
  const calls = [];
  const supabase = { rpc: async (name, args) => {
    calls.push({ name, args });
    return { error: null, data: args.post_type === 'talent'
      ? Array.from({ length: 7 }, (_, i) => post(i))
      : [{ ...post(99, 'testimony'), created_at: '2026-09-01T12:00:00Z' }] };
  } };
  const { talentsResult, testimoniesResult } = await loadHomePosts(supabase);
  assert.equal(talentsResult.items.length, 6);
  assert.equal(testimoniesResult.items.length, 1);
  assert.deepEqual(calls.map((call) => call.args.post_type).sort(), ['talent', 'testimony']);
});
test('filters, author search and popular ordering are forwarded before pagination', async () => {
  let params;
  const supabase = { rpc: async (name, args) => {
    assert.equal(name, 'search_public_posts'); params = args;
    return { error: null, data: Array.from({ length: 25 }, (_, i) => post(i)) };
  } };
  const result = await loadPublicPosts(supabase, 'talent', 24, { query: 'a,b_%', category: 'worship', sort: 'popular' });
  assert.deepEqual(params, { post_type: 'talent', search_query: 'a,b_%', category_filter: 'worship', sort_order: 'popular', page_offset: 24, page_size: 24 });
  assert.equal(result.items.length, 24);
  assert.equal(result.nextOffset, 48);
  assert.equal(result.hasMore, true);
  assert.equal(result.items[0].likes, 3);
});
test('final search page terminates pagination', async () => {
  const result = await loadPublicPosts({ rpc: async () => ({ error: null, data: [] }) }, 'testimony', 24);
  assert.equal(result.hasMore, false);
  assert.equal(result.nextOffset, 24);
});
test('missing migration never silently substitutes incomplete local search', async () => {
  const result = await loadPublicPosts({ rpc: async () => ({ error: { code: 'PGRST202' }, data: null }) }, 'talent', 0, { query: 'older post' });
  assert.match(result.error.message, /database update/);
  assert.deepEqual(result.items, []);
});
test('unexpected query errors are returned rather than displayed as no posts', async () => {
  const result = await loadPublicPosts({ rpc: async () => ({ error: { code: '42501', message: 'permission denied' }, data: null }) }, 'talent');
  assert.equal(result.error.message, 'permission denied');
});

test('Discord IDs reject placeholders, URLs, and malformed values', () => {
  assert.equal(discordId('123456789012345678'), '123456789012345678');
  for (const value of [undefined, 'your_server_id', 'https://discord.com', '123', '0'.repeat(18)]) assert.equal(discordId(value), null);
});
test('Discord invite links allow only approved HTTPS destinations', () => {
  assert.equal(discordInvite('https://discord.gg/abc123'), 'https://discord.gg/abc123');
  assert.equal(discordInvite('https://discord.com/invite/abc123'), 'https://discord.com/invite/abc123');
  for (const value of ['https://discord.gg/your-invite-code', 'http://discord.gg/test', 'https://discord.gg.evil.test/test', 'javascript:alert(1)', 'https://user:pass@discord.gg/test', 'https://discord.com/channels/123/456']) assert.equal(discordInvite(value), null);
});
test('community configuration is opt-in, excludes invalid IDs, and deduplicates channels', () => {
  const futureGatheringAt = new Date(Date.now() + 86_400_000).toISOString();
  const env = { NEXT_PUBLIC_DISCORD_SERVER_ID: '123456789012345678', NEXT_PUBLIC_DISCORD_PRAYER_CHANNEL_ID: '234567890123456789', NEXT_PUBLIC_DISCORD_TALENT_CHANNEL_ID: 'not-yet-set', NEXT_PUBLIC_DISCORD_VOICE_PRAYER_CHANNEL_ID: '345678901234567890', NEXT_PUBLIC_DISCORD_VOICE_FELLOWSHIP_CHANNEL_ID: '456789012345678901', NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_TITLE: 'Evening prayer', NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_AT: futureGatheringAt, NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_ROOM_ID: '345678901234567890' };
  const config = communityConfig(env);
  assert.equal(config.channels.length, 1);
  assert.deepEqual(config.rooms.map(({ name }) => name), ['Prayer Room', 'Fellowship Room']);
  assert.equal(config.nextGathering?.title, 'Evening prayer');
  assert.equal(config.nextGathering?.startsAt, futureGatheringAt);
  assert.equal(communityConfig({}).serverId, null);
  for (const key of ['NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_ROOM_ID', 'NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_AT', 'NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_TITLE', 'NEXT_PUBLIC_DISCORD_SERVER_ID']) {
    assert.equal(communityConfig({ ...env, [key]: '' }).nextGathering, null);
  }
  assert.equal(communityConfig({ ...env, NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_AT: '2020-01-01T12:00:00Z' }).nextGathering, null);
  assert.equal(communityConfig({ NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_TITLE: 'Missing date' }).nextGathering, null);
  assert.equal(communityConfig({ NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_TITLE: 'Old event', NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_AT: '2020-01-01T12:00:00Z' }).nextGathering, null);
});

test('quality revisions apply only to pending posts and return resubmissions to review', () => {
  assert.match(revisionSql, /where id = target_post_id and status = 'pending'/);
  assert.match(revisionSql, /and revision_state = 'requested'/);
  assert.match(revisionSql, /revision_state = 'resubmitted'/);
  assert.match(revisionSql, /before insert or update of title, description on public\.posts/);
  assert.doesNotMatch(revisionSql, /status = 'hidden'[\s\S]*POST_TITLE_QUALITY/);
});

test('chat moderation uses an inline confirmation instead of blocking browser dialogs', () => {
  assert.doesNotMatch(communityChatSource, /window\.confirm/);
  assert.match(communityChatSource, /role="alertdialog"/);
  assert.match(communityChatSource, /Confirm delete/);
});

test('Learn slugs are stable and safe for database keys', () => {
  assert.equal(learnContent.learnSlug('  John Wesley & Friends  '), 'john-wesley-friends');
  assert.equal(learnContent.learnSlug('Mary—Mother of Jesus'), 'mary-mother-of-jesus');
});

test('Scripture links preserve passage ranges and keep editorial text inside the search parameter', () => {
  for (const [reference, expected] of [
    ['  1 Corinthians 15:3–8 ', '1 Corinthians 15:3-8'],
    ['2 Samuel 11—12', '2 Samuel 11-12'],
    ['Psalm 51', 'Psalm 51'],
    ['Luke 19:10&version=OTHER#note', 'Luke 19:10&version=OTHER#note'],
  ]) {
    const url = new URL(scriptureHref(reference));
    assert.equal(url.origin + url.pathname, 'https://www.biblegateway.com/passage/');
    assert.deepEqual(url.searchParams.getAll('search'), [expected]);
    assert.deepEqual(url.searchParams.getAll('version'), ['WEB']);
    assert.equal(url.hash, '');
  }
});

test('each introductory lesson pairs a reflection with a verse from its opening passage', () => {
  const lessons = defaultLearnLessons();
  for (const slug of ['gospel', 'spirit', 'kingdom', 'resurrection', 'neighbour', 'prayer']) {
    const lesson = lessons.find(item => item.slug === slug);
    assert.ok(lesson?.reflection?.trim(), `Missing reflection for ${slug}`);
    const [passage] = lesson.scripture;
    const quote = featuredVerses[passage];
    assert.ok(quote?.text.trim(), `Missing quotation for ${passage}`);
    const range = /^(.+):([0-9]+)[–-]([0-9]+)$/.exec(passage);
    assert.ok(range, `Expected a chapter and verse range for ${passage}`);
    const [, chapter, first, last] = range;
    const [source, verse] = quote.verse.split(':');
    assert.equal(source, chapter);
    assert.ok(getPassage(passage)?.some(v => v.number === verse && v.text.includes(quote.text)), quote.verse);
    assert.ok(Number(verse) >= Number(first) && Number(verse) <= Number(last), `${quote.verse} is outside ${passage}`);
  }
});

test('every curated passage has exactly the referenced verses and preserves its order', () => {
  const people = [...defaultLearnPeople('figures'), ...defaultLearnPeople('messengers')];
  const references = new Set([
    ...defaultLearnLessons().flatMap(lesson => lesson.scripture),
    ...people.flatMap(person => person.scriptures),
    ...devotions.map(day => day.passage),
  ]);
  assert.equal(references.size, Object.keys(JSON.parse(webText)).length);
  for (const reference of references) {
    const verses = getPassage(reference);
    assert.ok(verses?.length > 0 && verses.every(v => v.text.trim().length && !v.text.includes('\uFFFD')), reference);
    assert.equal(getPassage(' ' + reference.replace('–', '-') + ' '), verses);
    const numbers = verses.map(v => v.number);
    if (reference === '2 Samuel 11–12') {
      assert.deepEqual(numbers, [27, 31].flatMap((len, i) => Array.from({ length: len }, (_, j) => (11 + i) + ':' + (j + 1))));
    } else {
      const match = /:(\d+)(?:–(\d+))?$/.exec(reference);
      assert.ok(match || reference === 'Psalm 51', 'Add an expected verse count for ' + reference);
      const start = match ? Number(match[1]) : 1;
      const end = match ? Number(match[2] ?? match[1]) : 19;
      assert.deepEqual(numbers, Array.from({ length: end - start + 1 }, (_, i) => String(start + i)), reference);
    }
  }
  for (const ref of ['John 3:1–999', 'constructor', '__proto__', '']) assert.equal(getPassage(ref), undefined);
});

test('the resurrection lesson and six New Testament witnesses retain distinct stories and sources', () => {
  const resurrection = defaultLearnLessons().find(lesson => lesson.slug === 'resurrection');
  assert.equal(resurrection.scripture[0], 'Luke 24:1–12');
  assert.match(resurrection.sections.flatMap(section => section.paragraphs).join(' '), /Mary Magdalene/);
  const figures = defaultLearnPeople('figures');
  assert.equal(new Set(figures.map(figure => figure.slug)).size, figures.length);
  for (const slug of ['mary-magdalene', 'peter', 'paul', 'john-son-of-zebedee', 'lydia', 'priscilla']) {
    const person = figures.find(figure => figure.slug === slug);
    assert.ok(person && [...person.biography, ...person.additions].filter(p => p.trim()).length >= 3 && person.scriptures.length >= 3, slug);
  }
});

test('devotionals follow a continuous UTC cycle through leap days and year boundaries', () => {
  assert.equal(devotions.length, 30);
  for (const field of ['slug', 'passage', 'reflection', 'action', 'prayer']) {
    assert.equal(new Set(devotions.map(item => item[field])).size, 30, field);
  }
  for (const item of devotions) {
    assert.ok(item.title && item.action && item.reflection && item.prayer);
    const verse = devotionVerse(item);
    const range = item.endVerse ? item.verse + '–' + item.endVerse : String(item.verse);
    assert.ok(verse?.text && verse.verse.endsWith(':' + range), item.passage);
    assert.ok(!/[,;:]$/.test(verse.text), 'Include the rest of the sentence for ' + item.passage);
  }
  for (const start of ['2028-02-25', '2026-12-25']) {
    const dates = Array.from({ length: 31 }, (_, i) => new Date(Date.parse(start) + i * 86400000));
    const days = dates.map(date => dailyReading(date));
    assert.equal(new Set(days.slice(0, 30).map(day => day.devotion.slug)).size, 30);
    assert.equal(days[30].devotion.slug, days[0].devotion.slug);
    assert.equal(days[0].date, start);
    assert.deepEqual(days[0], dailyReading(new Date(start + 'T23:59:59.999Z')));
  }
});

test('both plans have stable links for every day and reject out-of-range or ambiguous input', () => {
  assert.deepEqual(readingPlans.map(plan => plan.days.length), [7, 30]);
  assert.deepEqual(readingPlans[0].days, readingPlans[1].days.slice(0, 7));
  for (const plan of readingPlans) {
    assert.equal(planReading(plan.slug)?.number, 1);
    plan.days.forEach((devotion, i) => {
      const { query } = planHref(plan, i + 1);
      const reading = planReading(query.plan, String(query.day));
      assert.equal(reading?.devotion.slug, devotion.slug);
    });
    for (const day of ['', '0', '-1', '1.5', ['1', '2'], '1x', '2e1', String(plan.days.length + 1)]) {
      assert.equal(planReading(plan.slug, day), null);
    }
  }
  assert.equal(planReading('missing', '1'), null);
  assert.equal(planReading(['meet-jesus'], '1'), null);
});

test('reading libraries discard invalid entries and protect existing items when a list fills up', () => {
  const ids = Array.from({ length: 257 }, (_, i) => 'lesson:item-' + i);
  const library = normalizeLibrary({
    saved: [null, 3, 'lesson:../bad', 'post:story', 'devotion:', 'lesson:' + 'a'.repeat(81), ids[0], ...ids],
    completed: 'lesson:gospel', focus: 'unknown', largeText: 'true', owner: 'untrusted',
  });
  assert.deepEqual(library, { saved: ids.slice(0, 256), completed: [], focus: 'explore', largeText: false });
  const save = id => updateReading(library, { kind: 'saved', id, enabled: true });
  assert.deepEqual(save(ids[0]), library);
  assert.throws(() => save(ids[256]), RangeError);
  assert.throws(() => save('lesson:gospel?next=1'), /invalid reading/i);
  assert.deepEqual(updateReading(library, { kind: 'completed', id: ids[256], enabled: true }).completed, [ids[256]]);
  assert.deepEqual(library.saved, ids.slice(0, 256));
});

test('completion follows the reading across plans and suggestions skip completed or unpublished items', () => {
  const items = devotions.map(day => ({ id: 'devotion:' + day.slug }));
  const firstDay = plan => 'devotion:' + planReading(plan.slug, '1').devotion.slug;
  const mark = { kind: 'completed', id: firstDay(readingPlans[0]), enabled: true };
  const progress = updateReading(updateReading(emptyLibrary, mark), mark);
  assert.deepEqual(progress.completed, [firstDay(readingPlans[1])]);
  assert.deepEqual(progress.saved, []);
  const order = ['lesson:archived', ...[3, 0, 2, 4, 1].map(i => items[i].id)];
  assert.deepEqual(recommendations(items, order, progress.completed), [items[3], items[2], items[4]]);
  assert.deepEqual(updateReading(progress, { ...mark, enabled: false }), emptyLibrary);
});

test('guest changes use the latest browser data and reset removes only this library', () => {
  const values = new Map([['unrelated', 'keep'], [guestLibraryKey, 'bad JSON']]);
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  assert.deepEqual(loadGuestLibrary(storage), emptyLibrary);
  const save = { kind: 'saved', id: 'lesson:gospel', enabled: true };
  const first = changeGuestLibrary(storage, save);
  // Another tab changed focus between this tab's two actions.
  values.set(guestLibraryKey, JSON.stringify({ ...first, focus: 'prayer' }));
  changeGuestLibrary(storage, { kind: 'largeText', value: true });
  const both = changeGuestLibrary(storage, { ...save, kind: 'completed' });
  assert.deepEqual(both, { saved: [save.id], completed: [save.id], focus: 'prayer', largeText: true });
  changeGuestLibrary(storage, { ...save, enabled: false });
  assert.deepEqual(loadGuestLibrary(storage), { saved: [], completed: [save.id], focus: 'prayer', largeText: true });
  assert.deepEqual(loadGuestLibrary({ getItem: () => null }), emptyLibrary);
  assert.deepEqual(changeGuestLibrary(storage, { kind: 'reset' }), emptyLibrary);
  assert.deepEqual(values, new Map([['unrelated', 'keep']]));
});

test('blocked guest storage reports a failure instead of confirming an unsaved change or reset', () => {
  const blocked = () => { throw new Error('Storage blocked'); };
  assert.throws(() => loadGuestLibrary({ getItem: blocked }), /Storage blocked/);
  const storage = { getItem: () => null, setItem: blocked, removeItem: blocked };
  assert.throws(() => changeGuestLibrary(storage, { kind: 'focus', value: 'hope' }), /Storage blocked/);
  assert.throws(() => changeGuestLibrary(storage, { kind: 'reset' }), /Storage blocked/);
});

// Exercise the real Supabase query builder against an in-memory table. A stale
// write only misses the row if the request actually includes the revision filter.
function accountClient(rows, failure) {
  return createClient('https://example.invalid', 'test-key', {
    auth: { persistSession: false },
    global: {
      fetch: async (url, { method, body }) => {
        const { pathname, searchParams } = new URL(url);
        if (failure) return failure();
        if (pathname !== '/rest/v1/reading_library') throw new Error('Unexpected table');
        const fields = body && JSON.parse(body);
        const matches = rows.filter(row => ['user_id', 'revision'].every(key =>
          !searchParams.has(key) || searchParams.get(key) === 'eq.' + row[key]));
        if (method === 'POST') {
          if (rows.some(row => row.user_id === fields.user_id)) return Response.json({ code: '23505' }, { status: 409 });
          rows.push(fields);
          return Response.json([{ revision: fields.revision }]);
        } else if (method === 'PATCH') {
          for (const row of matches) Object.assign(row, fields);
        } else if (method !== 'GET') throw new Error('Unexpected write');
        const columns = searchParams.get('select').split(',');
        return Response.json(matches.map(row => Object.fromEntries(columns.map(key => [key, row[key]]))));
      },
    },
  });
}

test('account reads and updates stay with their owner and preserve independent reading choices', async () => {
  const rows = [{ user_id: 'a', saved: ['lesson:gospel', 'bad', 'lesson:gospel'], completed: [],
    focus: 'service', large_text: true, revision: 1 }];
  const client = accountClient(rows);
  const original = await readAccountLibrary(client, 'a');
  assert.deepEqual(original, { state: { saved: ['lesson:gospel'], completed: [], focus: 'service', largeText: true }, revision: 1 });
  assert.deepEqual(await readAccountLibrary(client, 'b'), initialVersion);
  const created = await changeAccountLibrary(client, 'b', initialVersion, { kind: 'focus', value: 'hope' });
  assert.deepEqual(created, { state: { ...emptyLibrary, focus: 'hope' }, revision: 1 });
  const changed = await changeAccountLibrary(client, 'a', original, { kind: 'completed', id: 'lesson:gospel', enabled: true });
  assert.deepEqual(changed, { state: { ...original.state, completed: ['lesson:gospel'] }, revision: 2 });
  assert.deepEqual(await readAccountLibrary(client, 'a'), changed);
  assert.deepEqual(await readAccountLibrary(client, 'b'), created);
});

test('a concurrent first save, stale update or stale reset cannot replace newer account choices', async () => {
  const rows = [];
  const client = accountClient(rows);
  const write = (version, action) => changeAccountLibrary(client, 'a', version, action);
  const save = { kind: 'saved', id: 'lesson:gospel', enabled: true };
  const reset = { kind: 'reset' };
  assert.deepEqual(await write(initialVersion, reset), initialVersion);
  assert.deepEqual(rows, []);
  const first = await write(initialVersion, save);
  assert.equal(await write(initialVersion, { kind: 'focus', value: 'hope' }), null);
  const marked = await write(first, { ...save, kind: 'completed' });
  const focused = await write(marked, { kind: 'focus', value: 'prayer' });
  const current = await write(focused, { kind: 'largeText', value: true });
  assert.equal(await write(first, reset), null);
  assert.deepEqual(await readAccountLibrary(client, 'a'), current);
  const cleared = await write(current, reset);
  assert.deepEqual(cleared, { state: emptyLibrary, revision: current.revision + 1 });
  assert.deepEqual(await readAccountLibrary(client, 'a'), cleared);
  assert.equal(await write(current, save), null);
  const next = await write(cleared, { kind: 'focus', value: 'service' });
  assert.equal(await write(first, save), null);
  assert.deepEqual(await readAccountLibrary(client, 'a'), next);
});

test('account outages and denied access surface errors instead of empty libraries or successful writes', async () => {
  for (const failure of [
    () => Response.json({ code: '42501', message: 'denied' }, { status: 403 }),
    () => { throw new TypeError('Offline'); },
  ]) {
    const client = accountClient([], failure);
    const existing = { state: { ...emptyLibrary, focus: 'hope' }, revision: 2 };
    await assert.rejects(readAccountLibrary(client, 'a'), /Library unavailable/);
    await assert.rejects(changeAccountLibrary(client, 'a', initialVersion, { kind: 'largeText', value: true }), /Library change failed/);
    await assert.rejects(changeAccountLibrary(client, 'a', existing, { kind: 'reset' }), /Library .*failed/);
  }
});

test('built-in figures and messengers each have distinct Scripture readings', () => {
  for (const kind of ['figures', 'messengers']) {
    const people = defaultLearnPeople(kind);
    assert.ok(people.length > 0, `No entries for ${kind}`);
    for (const person of people) {
      assert.ok(person.scriptures.length > 0 && person.scriptures.every(ref => ref.trim()), person.name);
      assert.equal(new Set(person.scriptures.map(scriptureHref)).size, person.scriptures.length, person.name);
    }
  }
});

test('Abraham’s story explains the change of name and the outcome for Isaac', () => {
  const abraham = defaultLearnPeople('figures').find(person => person.slug === 'abraham');
  assert.equal(abraham?.name, 'Abraham');
  assert.ok(abraham.scriptures.includes('Genesis 17:1–8'));
  assert.ok(abraham.scriptures.includes('Genesis 22:1–18'));
  const story = [...abraham.biography, ...abraham.additions].join(' ');
  assert.match(story, /Abram\b[^.]+name Abraham/);
  assert.match(story, /Isaac was spared/);
  assert.match(story, /provided a ram/);
});

test('Learn saves multi-word Bible references, reflections and paragraph breaks without blank entries', () => {
  const lesson = defaultLearnLessons()[0];
  const draft = { ...lesson, scripture: [' 1 John 2:15–17 ', '', ' Romans 12:1–15 '], reflection: ' What do you notice? ',
    sections: [{ heading: 'Read', paragraphs: [' First paragraph.\n \nSecond paragraph. ', ''] }] };
  const saved = learnContent.cleanLearnDraft(draft);
  assert.deepEqual(saved.scripture, ['1 John 2:15–17', 'Romans 12:1–15']);
  assert.equal(saved.reflection, 'What do you notice?');
  assert.deepEqual(saved.sections[0].paragraphs, ['First paragraph.', 'Second paragraph.']);
  assert.equal(draft.scripture.length, 3);

  const figure = defaultLearnPeople('figures')[0];
  const story = learnContent.cleanLearnDraft({ ...figure, additions: ['  ', ' A concluding thought. '], scriptures: [' Psalm 51 ', ''] });
  assert.deepEqual(story.additions, ['A concluding thought.']);
  assert.deepEqual(story.scriptures, ['Psalm 51']);
});

test('published Learn entries override, extend, order, and archive built-in content', () => {
  const defaults = [
    { slug: 'adam', sortOrder: 10, name: 'Adam' },
    { slug: 'moses', sortOrder: 20, name: 'Moses' },
  ];
  const rows = [
    { kind: 'figure', slug: 'moses', title: 'Moses', status: 'published', sort_order: 5, content: { slug: 'moses', sortOrder: 5, name: 'Moses updated' } },
    { kind: 'figure', slug: 'adam', title: 'Adam', status: 'archived', sort_order: 10, content: null, is_archived: true },
    { kind: 'figure', slug: 'ruth', title: 'Ruth', status: 'published', sort_order: 30, content: { slug: 'ruth', sortOrder: 30, name: 'Ruth' } },
  ];
  assert.deepEqual(learnContent.mergePublishedLearnContent(defaults, rows), [
    { slug: 'moses', sortOrder: 5, name: 'Moses updated' },
    { slug: 'ruth', sortOrder: 30, name: 'Ruth' },
  ]);
});

test('Learn drafts stay private while publishing and archiving remain explicit', () => {
  assert.match(learnSql, /published_content jsonb/);
  assert.match(learnSql, /lc\.published_content as content/);
  assert.match(learnSql, /lc\.status = 'archived' as is_archived/);
  assert.match(learnSql, /role = 'admin'/);
  assert.doesNotMatch(learnSql, /for delete/i);
});

test('Learn admin shares defaults through a neutral data module', () => {
  assert.match(learnManagerSource, /@\/lib\/learn\/defaults/);
  assert.doesNotMatch(learnManagerSource, /@\/components\/learn\/(HistoryGallery|GoodNewsLibrary)/);
});

test('moderator work assignments are enforced by the database', () => {
  assert.match(staffPermissionsSql, /review_submissions boolean not null default false/);
  assert.match(staffPermissionsSql, /manage_learn boolean not null default false/);
  assert.match(staffPermissionsSql, /has_staff_permission\('review_submissions'\)/);
  assert.match(staffPermissionsSql, /has_staff_permission\('manage_learn'\)/);
  assert.match(staffPermissionsSql, /before update on public\.posts/);
  assert.match(staffPermissionsSql, /Permitted staff can update Learn content/);
});

test('News Feed management separates admin sources from assigned editorial work', () => {
  assert.match(newsManagementSql, /manage_news boolean not null default false/);
  assert.match(newsManagementSql, /Admins can create news sources/);
  assert.match(newsManagementSql, /public\.has_staff_permission\('manage_news'\)/);
  assert.match(newsManagementSql, /Published news stories are readable/);
  assert.match(newsManagementSql, /feed_url text not null unique check \(feed_url ~ '\^https:\/\//);
});

test('News Feed source removal uses an inline confirmation', () => {
  assert.doesNotMatch(newsManagerSource, /window\.confirm/);
  assert.match(newsManagerSource, /role="alertdialog"/);
  assert.match(newsManagerSource, /Confirm removal/);
});

test('role and public-profile hardening stays in the final migration', () => {
  assert.match(securityHardeningSql, /and not public\.is_admin\(\)/);
  assert.match(securityHardeningSql, /security_invoker = true/);
  assert.match(securityHardeningSql, /revoke all on function %s from public, anon, authenticated/);
});

test('API rate limits and Discord announcement claims are durable and service-role-only', () => {
  assert.match(apiSecurityHardeningSql, /create table if not exists public\.api_rate_limits/);
  assert.match(apiSecurityHardeningSql, /on conflict \(scope, key_hash\) do update/);
  assert.match(apiSecurityHardeningSql, /to service_role/);
  assert.match(apiSecurityHardeningSql, /claim_discord_announcement/);
  assert.match(apiSecurityHardeningSql, /complete_discord_announcement/);
  assert.match(announcementSource, /claim_discord_announcement/);
  assert.match(announcementSource, /complete_discord_announcement/);
  assert.doesNotMatch(announcementSource, /new URL\(request\.url\)\.origin/);
});

test('request security rejects cross-site and oversized JSON reports', async () => {
  assert.equal(requestSecurity.isSameOriginRequest(new Request('https://gospel-arrow.vercel.app/api/test', {
    method: 'POST',
    headers: { origin: 'https://gospel-arrow.vercel.app' },
  })), true);
  assert.equal(requestSecurity.isSameOriginRequest(new Request('https://gospel-arrow.vercel.app/api/test', {
    method: 'POST',
    headers: { origin: 'https://attacker.example' },
  })), false);

  const parsed = await requestSecurity.readLimitedJson(new Request('https://gospel-arrow.vercel.app/api/test', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'safe' }),
  }), 100);
  assert.deepEqual(parsed, { message: 'safe' });

  await assert.rejects(
    requestSecurity.readLimitedJson(new Request('https://gospel-arrow.vercel.app/api/test', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'x'.repeat(200) }),
    }), 50),
    error => error?.status === 413,
  );
});
