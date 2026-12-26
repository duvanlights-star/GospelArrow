import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const { weeks, weekSelection } = await loadModule('../lib/learn/weeks.ts');
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const scheduleUrl = await moduleUrl('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const guidanceUrl = await moduleUrl('../lib/learn/guidance.ts');
const { discussionQuestions } = await import(guidanceUrl);
const { planReading } = await import(scheduleUrl);
const { readingDiscussion } = await loadModule('../components/community/readingDiscussion.ts', {
  '@/lib/learn/defaults': await moduleUrl('../lib/learn/defaults.ts', { '@/lib/learn/content': await moduleUrl('../lib/learn/content.ts') }),
  '@/lib/learn/devotions': devotionsUrl,
  '@/lib/learn/guidance': guidanceUrl,
  '@/lib/learn/reading-schedule': scheduleUrl,
});
const { discussionHref } = await loadModule('../lib/learn/discussion.ts');
const { normalizeLibrary, updateReading, emptyLibrary } = await loadModule('../lib/learn/library.ts');
const { invitationPath, copyInvitation } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/events': await moduleUrl('../lib/community/events.ts'),
  '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
});
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

// These pairs double as the public invitation and reading sequence.
const passages = {
  'come-and-see': 'John 1:35–42',
  'still-waters': 'Psalm 23:1–6',
  'room-to-listen': 'Mark 10:46–52',
  'grace-at-work': 'Ephesians 2:4–10',
  'a-shared-table': 'Mark 2:13–17',
  'quiet-prayer': 'Matthew 6:5–8',
  'gentle-words': 'Proverbs 15:1–4',
  'one-body': '1 Corinthians 12:14–22',
  'giving-comfort': '2 Corinthians 1:3–7',
  'bread-to-share': 'Isaiah 58:6–10',
  'called-by-name': 'John 20:11–18',
  'all-things-new': 'Revelation 21:1–5',
};
const anchor = Date.UTC(2026, 11, 21);
const dayMs = 86_400_000;

test('all twelve guides have original reflections, prayers and three distinct practices', () => {
  assert.deepEqual(weeks.map(item => item.slug), Object.keys(passages));
  for (const field of ['title', 'intro', 'devotion', 'prayer']) {
    const values = weeks.map(item => item[field].trim());
    assert.ok(values.every(Boolean));
    assert.equal(new Set(values).size, 12, field);
  }
  const steps = weeks.flatMap(item => item.steps);
  for (const field of ['title', 'practice']) {
    const values = steps.map(item => item[field].trim());
    assert.ok(values.every(Boolean));
    assert.equal(new Set(values).size, 36, field);
  }
  for (const week of weeks) {
    assert.equal(week.steps.length, 3);
    assert.ok(week.steps[0].practice.includes(passages[week.slug]), week.slug);
    for (const step of week.steps) {
      assert.doesNotMatch(step.practice, /https?:|\b(post|upload|publish|register|submit|email|home address|phone number|full name|sign in)\b/i);
    }
  }
});

test('the numbered WEB passage, permanent plan day and Fellowship question agree for every guide', () => {
  for (const week of weeks) {
    const id = 'devotion:' + week.devotion;
    const reading = readingDiscussion(id);
    assert.equal(reading.context, 'selected');
    assert.equal(reading.id, id);
    assert.equal(reading.passage, passages[week.slug]);
    assert.match(reading.question, /\?$/);
    assert.equal(reading.question, discussionQuestions[id]);
    assert.deepEqual(discussionHref(id), { pathname: '/community', query: { discuss: id } });
    const { plan, day } = reading.href.query;
    const { devotion } = planReading(plan, String(day));
    assert.equal(devotion.slug, week.devotion);
    assert.equal(devotion.passage, reading.passage);
    assert.notEqual(week.prayer, devotion.prayer);
    assert.notEqual(week.intro, devotion.reflection);
    assert.ok(week.steps.every(item => item.practice !== devotion.action));
    const [, first, last] = reading.passage.match(/:(\d+)–(\d+)$/);
    const verses = getPassage(reading.passage);
    assert.deepEqual(verses.map(item => Number(item.number)),
      Array.from({ length: Number(last) - Number(first) + 1 }, (_, i) => Number(first) + i));
    assert.ok(verses.every(item => item.text.trim()));
  }
});

test('rotation advances at Monday 00:00 UTC, crosses year boundaries and repeats every twelve weeks', () => {
  for (let i = -24; i <= 24; i++) {
    const monday = new Date(anchor + i * 7 * dayMs);
    assert.equal(monday.getUTCDay(), 1);
    const expected = weeks[(i + 24) % 12];
    const result = weekSelection(undefined, monday);
    assert.deepEqual(result, {
      week: expected, current: true, invalid: false,
      start: monday.toISOString().slice(0, 10), path: '/learn/week?guide=' + expected.slug,
    });
    assert.deepEqual(weekSelection(expected.slug, monday), result);
    assert.deepEqual(weekSelection(undefined, new Date(monday.getTime() + 7 * dayMs - 1)), result);
    assert.notEqual(weekSelection(undefined, new Date(monday.getTime() - 1)).week.slug, expected.slug);
  }
  for (const [instant, start] of [
    ['2024-02-29T22:00:00Z', '2024-02-26'],
    ['2027-03-29T00:30:00+01:00', '2027-03-22'],
    ['2027-10-31T23:30:00-01:00', '2027-11-01'],
    ['2028-02-29T12:00:00Z', '2028-02-28'],
  ]) assert.equal(weekSelection(undefined, new Date(instant)).start, start);
});

test('fixed guide links retain the requested content without a stale date and malformed selections fall back to this week', () => {
  const now = new Date(anchor + 4 * dayMs);
  const current = weekSelection(undefined, now);
  for (const week of weeks) {
    const selected = weekSelection(week.slug, now);
    assert.equal(selected.week, week);
    assert.equal(selected.invalid, false);
    assert.equal(selected.current, week === current.week);
    assert.equal(selected.start, week === current.week ? current.start : '');
    assert.equal(selected.path, '/learn/week?guide=' + week.slug);
  }
  for (const value of ['', 'constructor', '__proto__', 'COME-AND-SEE', 'missing', 'quiet-prayer&note=x',
    ['one-body'], ['one-body', 'quiet-prayer'], ['one-body', 'one-body']]) {
    assert.deepEqual(weekSelection(value, now), { ...current, invalid: true });
  }
});

test('public invitations retain only the guide slug and omit practice anchors, progress and extras', async () => {
  const origin = 'https://example.invalid';
  for (const { slug } of weeks) {
    const path = '/learn/week?guide=' + slug;
    const extra = path + '&completed=1&draft=private#practice-2';
    assert.equal(invitationPath(extra), path);
    assert.equal(invitationPath(path + '&guide=' + slug), '/learn/week');
    let copied;
    const result = await copyInvitation(extra, origin, async value => { copied = value; });
    assert.deepEqual(result, { copied: true, manual: '' });
    assert.equal(copied, origin + path);
    const fallback = await copyInvitation(extra, origin, async () => { throw new Error('Clipboard unavailable'); });
    assert.deepEqual(fallback, { copied: false, manual: origin + path });
  }
  assert.equal(invitationPath('/learn/week?guide=missing&note=private'), '/learn/week');
});

test('saving a guide and marking its three practices are independent across rotations and can be undone', () => {
  for (const { slug } of weeks) {
    const saved = 'guide:' + slug;
    const ids = [1, 2, 3].map(n => `week:${slug}:${n}`);
    let state = updateReading(emptyLibrary, { kind: 'saved', id: saved, enabled: true });
    for (const id of ids) state = updateReading(state, { kind: 'completed', id, enabled: true });
    const restored = normalizeLibrary(JSON.parse(JSON.stringify(state)));
    assert.deepEqual(restored.saved, [saved]);
    assert.deepEqual(restored.completed, [...ids].reverse());
    const undone = updateReading(restored, { kind: 'completed', id: ids[1], enabled: false });
    assert.deepEqual(undone.completed, [ids[2], ids[0]]);
    assert.deepEqual(undone.saved, [saved]);
    assert.deepEqual(normalizeLibrary({ saved: ids, completed: [saved] }), emptyLibrary);
  }
});
