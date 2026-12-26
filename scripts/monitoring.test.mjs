import test from 'node:test';
import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { moduleUrl, loadModule } from './load-module.mjs';

// Run the real routes and Supabase query builder with fake credentials and a
// per-test fetch implementation. No environment file, browser or server needed.
const supabase = {
  'server-only': 'data:text/javascript,',
  '@supabase/supabase-js': import.meta.resolve('@supabase/supabase-js'),
  'process.env.NEXT_PUBLIC_SUPABASE_URL': '"https://db.example.invalid"',
  'process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY': '"test-public"',
  'process.env.SUPABASE_SECRET_KEY': '"test-admin"',
};
const health = await moduleUrl('../lib/monitoring/health.ts', { ...supabase, 'server-only': 'data:text/javascript,' });
const reporter = await moduleUrl('../lib/monitoring/client-report.ts');
const server = {
  '@/lib/supabase/admin': await moduleUrl('../lib/supabase/admin.ts', supabase),
  '@/lib/security/request': await moduleUrl('../lib/security/request.ts', { 'process.env.API_RATE_LIMIT_SECRET': '"test-secret"' }),
};
const limiter = await moduleUrl('../lib/security/rate-limit.ts', server);
let instance = 0;

function healthRoute(t, respond) {
  t.mock.method(globalThis, 'fetch', (input, init) => respond(new URL(input), init));
  return loadModule('../app/api/health/route.ts', { '@/lib/monitoring/health': health + '#' + ++instance });
}

test('anonymous health probes coalesce bursts, accept an empty public feed and refresh after five seconds', async t => {
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const calls = [];
  const { GET } = await healthRoute(t, (url, init) => {
    calls.push({ url, init });
    return Response.json(url.pathname.endsWith('/posts') ? [] : [{ id: 1 }]);
  });
  const results = await Promise.all([GET(), GET()]);
  assert.equal(calls.length, 2);
  for (const { init } of calls) {
    assert.equal(init.method, 'GET');
    assert.equal(init.cache, 'no-store');
    assert.equal(new Headers(init.headers).get('apikey'), 'test-public');
    assert.equal(new Headers(init.headers).has('cookie'), false);
  }
  const query = calls.find(({ url }) => url.pathname === '/rest/v1/posts').url.searchParams;
  assert.equal(query.get('select'), 'type');
  assert.equal(query.get('status'), 'eq.approved');
  assert.equal(query.get('limit'), '1');
  for (const response of results) {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), {
      status: 'ok', database: 'ok', publicPosts: 'ok', durationMs: 0, checkedAt: new Date(now).toISOString(),
    });
  }
  now += 5000;
  await GET();
  assert.equal(calls.length, 4);
});

test('missing settings, invalid posts and upstream failures return a minimal 503 without service details', async t => {
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  let settings = [], posts = [{ type: 'testimony' }];
  const { GET } = await healthRoute(t, url => {
    if (url.pathname.endsWith('/posts')) return Response.json(posts);
    if (!settings) return Response.json({ message: 'private service detail' }, { status: 403 });
    return Response.json(settings);
  });
  async function check(database, publicPosts) {
    now += 5000;
    const response = await GET();
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), {
      status: 'degraded', database, publicPosts, durationMs: 0, checkedAt: new Date(now).toISOString(),
    });
  }
  await check('unavailable', 'ok');
  settings = [{ id: 1 }];
  posts = [{ type: 'private service detail' }];
  await check('ok', 'unavailable');
  settings = null;
  await check('unavailable', 'unavailable');
});

test('both probes share a short deadline and a timeout does not retry or hide the successful dependency', async t => {
  const timeout = new AbortController();
  const deadlines = t.mock.method(AbortSignal, 'timeout', () => timeout.signal);
  const signals = [];
  const { GET } = await healthRoute(t, (url, init) => {
    signals.push(init.signal);
    if (url.pathname.endsWith('/posts')) return Response.json([{ type: 'talent' }]);
    return new Promise((_, reject) => {
      init.signal.addEventListener('abort', () => reject(new Error('private upstream error')), { once: true });
      setImmediate(() => timeout.abort());
    });
  });
  const response = await GET();
  assert.equal(response.status, 503);
  assert.equal((await response.json()).publicPosts, 'ok');
  assert.deepEqual(signals, [timeout.signal, timeout.signal]);
  assert.ok(deadlines.mock.calls[0].arguments[0] <= 3000);
});

test('browser reporting removes messages, stacks, account identifiers and query strings before sending', async t => {
  const { reportRenderingError } = await import(reporter);
  const send = t.mock.method(globalThis, 'fetch', async () => new Response());
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: { pathname: '/members/private' } } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else delete globalThis.window;
  });
  reportRenderingError(new TypeError('private form entry'), 'page');
  globalThis.window.location.pathname = '/learn?lesson=private#section';
  reportRenderingError(Object.assign(new Error('private'), { digest: '3210' }), 'global');
  const reports = send.mock.calls.map(({ arguments: [path, init] }) => {
    assert.equal(path, '/api/client-errors');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.referrerPolicy, 'origin');
    return JSON.parse(init.body);
  });
  assert.deepEqual(reports, [
    { message: 'TypeError', path: '/members/[id]', digest: null },
    { message: 'Site layout error', path: '/learn', digest: '3210' },
  ]);
});

test('public reading and support reports keep only the approved route, never a choice or fragment', async () => {
  const { clientReport } = await import(reporter);
  for (const path of ['/explore', '/learn/path', '/learn/memorise', '/churches/support', '/today', '/learn/reflections', '/learn/journey', '/learn/review']) {
    for (const extra of ['?verse=private&need=private#section', '#private', '']) {
      const report = clientReport({ path: path + extra, message: 'TypeError', notes: 'private' });
      assert.deepEqual(report, { path, message: 'TypeError', digest: null });
      assert.deepEqual(clientReport(report), report);
    }
    assert.equal(clientReport({ path: path + '/private' }).path, null);
  }
});

const daily = '/learn?section=daily';
const download = '/learn/offline?reading=the-guest-list';
const studyPath = '/explore?passage=luke-14-12-14&verse=luke-14-13';
const fileHeaders = { 'content-type': 'text/plain; charset=utf-8', 'content-disposition': 'inline; filename="gospelarrow-the-guest-list.txt"' };
const study = [
  'GospelArrow · The guest list', '', 'GospelArrow reading note', 'Example', '',
  'Luke 14:12–14 · World English Bible', '12  Example 1', '13  "Example 2"', '14  One & two', '',
  'Study guide · GospelArrow', 'Example', '', 'https://gospel-arrow.vercel.app' + studyPath, '', 'Return to verse 13', 'Example', '',
].join('\r\n');
const pages = new Map([
  ['/', '<h1>Meet Jesus. <em>Grow together.</em></h1><a href="/learn?lesson=gospel#lesson">Explore the Gospel</a>' +
    'Today in Scripture · World English Bible <a href="/learn?section=daily">Read today’s devotional</a>'],
  [daily, '<p>Daily devotional</p><h1>The guest list</h1>Luke 14:12–14 · World English Bible' +
    '<p><sup>12</sup>Example 1</p><p><sup class="verse">13</sup>&quot;Example 2&quot;</p><p><sup>14</sup>One &amp; two</p>' +
    '<a href="' + studyPath.replace('&', '&amp;') + '">Explore</a>Put it into practice · A prayer' +
    '<a href="' + download + '" download="gospelarrow-the-guest-list.txt">Download this Bible study (TXT)</a>'],
  ['/today', '<h1>My Day with God</h1>World English Bible'],
  ['/learn/reflections', '<h1>Weekly reflections</h1>'],
  ['/learn/journey', '<h1>My discipleship journey</h1>My reading focus'],
  ['/learn/review', '<h1>Spiritual growth review</h1>Download blank review'],
  ['/learn/memorise?verse=mark-10-45', '<h1>World English Bible</h1>Mark 10:45 · a ransom for many'],
]);

async function checkUptime(overrides = {}) {
  const workflow = await readFile(new URL('../.github/workflows/uptime.yml', import.meta.url), 'utf8');
  const script = workflow.match(/<<'JS'\r?\n([\s\S]+?)\r?\n\s*JS\s*$/m)?.[1];
  assert.ok(script);
  const calls = new Map();
  const context = {
    AbortSignal, process: { env: {} }, console: { log() {}, error() {} },
    setTimeout: resolve => resolve(),
    fetch: async (input, options) => {
      const { origin, pathname, search } = new URL(input);
      const path = pathname + search;
      calls.set(path, (calls.get(path) ?? 0) + 1);
      assert.equal(origin, 'https://gospel-arrow.vercel.app');
      assert.ok(options.signal instanceof AbortSignal && options.redirect === 'error' && options.cache === 'no-store');
      if (overrides[path]) return overrides[path]();
      if (path === '/api/health') return Response.json({ status: 'ok', database: 'ok', publicPosts: 'ok' });
      if (path.startsWith('/api/public/posts?')) return Response.json({ items: [] });
      if (path === download) return new Response(study, { headers: fileHeaders });
      return new Response(pages.get(path));
    },
  };
  await runInNewContext('(async () => {\n' + script + '\n})()', context);
  return { calls, failed: context.process.exitCode };
}

test('uptime checks validate each page and detect fallback or script-only responses offline', async () => {
  const healthy = await checkUptime();
  assert.equal(healthy.failed, undefined);
  for (const path of [...pages.keys(), download, '/api/health', '/api/public/posts?type=talent', '/api/public/posts?type=testimony']) {
    assert.equal(healthy.calls.get(path), 1, path);
  }
  for (const [path, body] of pages) {
    const fallback = await checkUptime({ [path]: () => new Response('<h1>Unavailable</h1>World English Bible<script>' + body + '</script>') });
    assert.equal(fallback.failed, 1, path);
    assert.equal(fallback.calls.get(path), 3);
    assert.equal(fallback.calls.get('/api/health'), 1);
  }
});

test('uptime follows only the offered daily slug and rejects a missing, mismatched or incomplete study', async () => {
  for (const link of ['', download + '&extra=value', 'https://outside.invalid' + download]) {
    const result = await checkUptime({ [daily]: () => new Response(pages.get(daily).replace(download, link)) });
    assert.equal(result.failed, 1);
    assert.ok([...result.calls.keys()].every(path => !path.includes('/offline')));
  }
  for (const response of [
    () => new Response('Unavailable', { status: 503 }),
    () => new Response(study, { headers: { ...fileHeaders, 'content-type': 'text/html' } }),
    () => new Response(study, { headers: { ...fileHeaders, 'content-disposition': 'inline; filename="gospelarrow-other.txt"' } }),
    ...['<h1>Unavailable</h1>', study.replace('The guest list', 'Other'), study.replace('13  ', ''),
      study.replace('Example 1', 'Changed'), study.replace(studyPath, '/explore'), study.split('Return to verse')[0]]
      .map(value => () => new Response(value, { headers: fileHeaders })),
  ]) {
    const result = await checkUptime({ [download]: response });
    assert.equal(result.failed, 1);
    assert.equal(result.calls.get(download), 3);
    assert.equal(result.calls.get(daily), 3);
    assert.equal(result.calls.get('/'), 1);
  }
});

async function ingestion(t, respond) {
  const requests = [], logs = [];
  for (const method of ['error', 'warn']) t.mock.method(console, method, (...args) => logs.push(args));
  t.mock.method(globalThis, 'fetch', async (input, init) => {
    const endpoint = new URL(input).pathname.split('/').pop();
    requests.push({ endpoint, body: JSON.parse(init.body), signal: init.signal });
    return respond(endpoint);
  });
  const { POST } = await loadModule('../app/api/client-errors/route.ts', {
    ...server,
    '@/lib/security/rate-limit': limiter + '#' + ++instance,
    '@/lib/monitoring/client-report': reporter,
  });
  function send(body, headers = {}) {
    return POST(new Request('https://example.invalid/api/client-errors', {
      method: 'POST',
      headers: { origin: 'https://example.invalid', 'x-forwarded-for': '192.0.2.1', 'user-agent': 'private device',
        'content-type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }));
  }
  return { send, requests, logs };
}

test('legacy client details are filtered before logging and optional storage', async t => {
  const { send, requests, logs } = await ingestion(t, () => Response.json(true));
  const result = await send({
    message: 'private@example.invalid', path: '/testimonies/private?secret=private',
    stack: 'private stack', digest: 'private session', extras: 'private',
  });
  assert.equal(result.status, 202);
  assert.deepEqual(await result.json(), { ok: true });
  assert.deepEqual(requests.map(call => call.endpoint), ['consume_api_rate_limit', 'client_error_events']);
  const summary = { message: 'Page rendering error', path: '/testimonies/[id]', digest: null };
  assert.deepEqual(requests[1].body, summary);
  assert.deepEqual(logs[0][1], summary);
  assert.ok(requests[0].signal instanceof AbortSignal && requests[0].signal === requests[1].signal);
  assert.doesNotMatch(JSON.stringify({ requests, logs }), /private|192\.0\.2\.1/);
  await send({ message: 'old client', digest: '12345', path: '/unknown/private' });
  assert.deepEqual(requests.at(-1).body, { message: 'Server rendering error', path: null, digest: '12345' });
});

test('invalid reports are rejected before reaching any database or hosting log', async t => {
  const { send, requests, logs } = await ingestion(t, () => Response.json(true));
  const body = { message: 'private' };
  for (const [payload, headers, status] of [
    [body, { origin: 'https://other.invalid' }, 403], [body, { 'sec-fetch-site': 'cross-site' }, 403],
    [body, { 'content-type': 'application/jsonp' }, 415], [body, { 'content-length': '20000' }, 413],
    ['x'.repeat(17000), {}, 413], ['{', {}, 400], [[], {}, 400], [{ message: ' ' }, {}, 400],
  ]) {
    const response = await send(payload, headers);
    assert.equal(response.status, status);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.doesNotMatch(await response.text(), /private/);
  }
  assert.deepEqual(requests, []);
  assert.deepEqual(logs, []);
});

test('a shared rate limit prevents logging and storage', async t => {
  const { send, requests, logs } = await ingestion(t, () => Response.json(false));
  const response = await send({ message: 'TypeError' });
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get('retry-after')) > 0);
  assert.equal(requests.length, 1);
  assert.deepEqual(logs, []);
});

test('the local cap protects an unavailable service and resets without logging provider errors', async t => {
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const { send, requests, logs } = await ingestion(t, () =>
    Response.json({ code: 'private code', message: 'private details' }, { status: 403 }));
  const body = { message: 'private client detail' };
  for (let i = 0; i < 10; i++) assert.equal((await send(body)).status, 202);
  const before = requests.length;
  assert.equal((await send(body)).status, 429);
  assert.equal(requests.length, before);
  now += 60000;
  assert.equal((await send(body)).status, 202);
  assert.doesNotMatch(JSON.stringify(logs), /private/);
});

// Bootstrap the request-local storage normally supplied by Next's server runtime.
const needsStorage = !globalThis.AsyncLocalStorage;
if (needsStorage) globalThis.AsyncLocalStorage = AsyncLocalStorage;
const { unstable_doesMiddlewareMatch } = await import('next/experimental/testing/server.js');
if (needsStorage) delete globalThis.AsyncLocalStorage;
const { NextRequest } = await import('next/server.js');
const { proxy, config } = await loadModule('../proxy.ts', {
  ...supabase, '@supabase/ssr': import.meta.resolve('@supabase/ssr'), 'next/server': import.meta.resolve('next/server.js'),
});

test('session refresh runs only on protected paths and their descendants', () => {
  for (const url of ['/admin', '/admin/settings', '/profile', '/submit?type=talent', '/my-submissions', '/settings']) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), true, url);
  }
  for (const url of ['/', '/api/health', '/api/client-errors', '/learn', '/login', '/auth/callback', '/profile-public', '/administer']) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), false, url);
  }
});

const cookieKey = 'sb-db-auth-token';
function protectedRequest(expiresAt) {
  const request = new NextRequest('https://example.invalid/profile', { headers: { cookie: 'unrelated=keep' } });
  if (expiresAt) {
    const session = { access_token: 'old', refresh_token: 'old-refresh', expires_at: expiresAt, user: { id: 'sample' } };
    const encoded = Buffer.from(JSON.stringify(session)).toString('base64url');
    request.cookies.set(cookieKey + '.0', 'base64-' + encoded.slice(0, 40));
    request.cookies.set(cookieKey + '.1', encoded.slice(40));
  }
  return request;
}

test('Supabase refresh replaces old cookie chunks for the server render and browser without caching', async t => {
  const request = protectedRequest(1);
  const calls = t.mock.method(globalThis, 'fetch', async input => {
    const user = { id: 'sample' };
    return Response.json(new URL(input).pathname.endsWith('/user') ? user : {
      access_token: 'fresh', refresh_token: 'new-refresh', expires_in: 3600, token_type: 'bearer', user,
    });
  });
  const response = await proxy(request);
  assert.ok(calls.mock.calls.every(({ arguments: [, init] }) => init.signal && init.cache === 'no-store'));
  const session = response.cookies.get(cookieKey);
  assert.ok(session?.value && session.maxAge > 0);
  assert.equal(request.cookies.get(cookieKey)?.value, session.value);
  for (const chunk of ['.0', '.1']) {
    assert.equal(request.cookies.has(cookieKey + chunk), false);
    assert.equal(response.cookies.get(cookieKey + chunk)?.maxAge, 0);
  }
  assert.equal(request.cookies.get('unrelated').value, 'keep');
  assert.equal(response.headers.get('x-middleware-request-cookie'), request.headers.get('cookie'));
  assert.equal(response.headers.has('cookie'), false);
  assert.match(response.headers.get('cache-control'), /private.*no-store/);
  assert.equal(response.headers.get('pragma'), 'no-cache');
  assert.equal(response.headers.get('expires'), '0');
});

test('a revoked session expires the browser cookies and leaves the next render signed out', async t => {
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    code: 'refresh_token_not_found', error_code: 'refresh_token_not_found', message: 'Session revoked',
  }, { status: 400 }));
  const request = protectedRequest(1);
  const response = await proxy(request);
  assert.equal(request.headers.get('cookie'), 'unrelated=keep');
  assert.equal(response.headers.get('x-middleware-request-cookie'), 'unrelated=keep');
  for (const chunk of ['.0', '.1']) assert.equal(response.cookies.get(cookieKey + chunk)?.maxAge, 0);
  assert.match(response.headers.get('cache-control'), /private.*no-store/);
});

test('guests skip auth network requests and a stalled account check cannot hold up the proxy', { timeout: 1500 }, async t => {
  const deadline = new AbortController();
  t.mock.method(AbortSignal, 'timeout', () => deadline.signal);
  const calls = t.mock.method(globalThis, 'fetch', () => {
    setImmediate(() => deadline.abort());
    return new Promise(() => {});
  });
  const guest = await proxy(protectedRequest());
  assert.equal(calls.mock.callCount(), 0);
  assert.match(guest.headers.get('cache-control'), /private.*no-store/);
  const request = protectedRequest(Math.floor(Date.now() / 1000) + 3600);
  const before = request.headers.get('cookie');
  const response = await proxy(request);
  assert.equal(calls.mock.calls[0].arguments[1].signal.aborted, true);
  assert.equal(request.headers.get('cookie'), before);
  assert.equal(response.headers.has('set-cookie'), false);
  assert.match(response.headers.get('cache-control'), /private.*no-store/);
});
