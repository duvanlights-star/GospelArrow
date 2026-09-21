import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Compile the actual dependency-free TypeScript modules in memory: no generated
// files, database mutations, or extra test dependency needed.
async function loadModule(path) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
const { effectiveAccountStatus } = await loadModule('../lib/account/status.ts');
const { loadPublicPosts, loadHomePosts } = await loadModule('../lib/posts/public.ts');
const { communityConfig, discordId, discordInvite } = await loadModule('../lib/discord/community.ts');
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
const learnContent = await loadModule('../lib/learn/content.ts');
const now = Date.parse('2026-09-20T12:00:00Z');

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

function post(id, type = 'talent') {
  return { id: `${type}-${id}`, type, title: `Post ${id}`, created_at: '2026-09-20T12:00:00Z', likes: '3', prayers: '2', comments: '1' };
}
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
  for (const value of ['http://discord.gg/test', 'https://discord.gg.evil.test/test', 'javascript:alert(1)', 'https://user:pass@discord.gg/test', 'https://discord.com/channels/123/456']) assert.equal(discordInvite(value), null);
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
