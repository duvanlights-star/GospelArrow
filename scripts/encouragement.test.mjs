import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const scheduleUrl = await moduleUrl('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const { devotions } = await import(devotionsUrl);
const { dailyReading, planReading } = await import(scheduleUrl);
const { encouragements, dailyEncouragement } = await loadModule('../lib/learn/encouragement.ts', {
  '@/lib/learn/devotions': devotionsUrl,
  '@/lib/learn/reading-schedule': scheduleUrl,
});
const { invitationPath, copyInvitation } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/events': await moduleUrl('../lib/community/events.ts'),
  '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
});
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage, devotionVerse } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

test('all thirty readings have a distinct short encouragement, prayer and practice beside the WEB text', () => {
  assert.equal(devotions.length, 30);
  assert.deepEqual(Object.keys(encouragements).sort(), devotions.map(item => item.slug).sort());
  for (const field of ['title', 'message', 'practice', 'prayer']) {
    const values = Object.values(encouragements).map(item => item[field].trim());
    assert.ok(values.every(Boolean));
    assert.equal(new Set(values).size, devotions.length);
  }
  for (const devotion of devotions) {
    const { message, prayer, practice } = encouragements[devotion.slug];
    assert.ok(message.length <= 180, devotion.slug);
    assert.notEqual(message, devotion.reflection);
    assert.notEqual(prayer, devotion.prayer);
    assert.notEqual(practice, devotion.action);
    assert.doesNotMatch(practice, /https?:|\b(post|upload|publish|register|submit|email|address|phone number|full name|sign in)\b/i);
    const verses = getPassage(devotion.passage);
    const excerpt = devotionVerse(devotion);
    assert.ok(excerpt?.text && verses.map(line => line.text).join(' ').includes(excerpt.text), devotion.passage);
    assert.ok(!message.includes(excerpt.text));
  }
  assert.equal(getPassage('John 11:32–36').find(verse => verse.number === '35').text, 'Jesus wept.');
  assert.equal(getPassage('Psalm 13:1–6').flatMap(line => line.text.match(/How long/g) ?? []).length, 4);
});

test('the card and reader use the same UTC day as the devotional through year and leap-day boundaries', () => {
  const slugs = new Set();
  for (let day = 0; day < 75; day++) {
    const midnight = Date.UTC(2023, 11, 25 + day);
    const before = dailyEncouragement(undefined, new Date(midnight - 1));
    const date = new Date(midnight);
    const expected = dailyReading(date);
    const current = dailyEncouragement(undefined, date);
    assert.notEqual(before.devotion.slug, current.devotion.slug);
    assert.equal(current.current, true);
    assert.equal(current.invalid, false);
    assert.deepEqual(current.devotion, expected.devotion);
    assert.equal(current.date, expected.date);
    assert.equal(current.dateLabel, expected.dateLabel);
    assert.deepEqual(current, dailyEncouragement(undefined, new Date(midnight + 86_399_999)));
    assert.deepEqual(current, dailyEncouragement(current.devotion.slug, date));
    slugs.add(current.devotion.slug);
  }
  assert.equal(slugs.size, 30);
});

test('a copied link keeps its original words and plan day after midnight without carrying personal text', () => {
  for (let day = 0; day < 30; day++) {
    const now = new Date(Date.UTC(2026, 11, 26 + day, 23, 59, 59, 999));
    const original = dailyEncouragement(undefined, now);
    const { slug } = original.devotion;
    assert.equal(original.path, '/learn/encouragement?reading=' + slug);
    const saved = dailyEncouragement(slug, new Date(now.getTime() + 1));
    assert.equal(saved.current, false);
    assert.equal(saved.invalid, false);
    assert.equal(saved.date, undefined);
    assert.equal(saved.dateLabel, undefined);
    for (const field of ['message', 'title', 'prayer', 'practice', 'href', 'path', 'devotion']) {
      assert.deepEqual(saved[field], original[field]);
    }
    const { pathname, query } = saved.href;
    assert.equal(pathname, '/learn');
    assert.equal(query.section, 'plans');
    assert.equal(query.plan, 'follow-jesus');
    assert.deepEqual(planReading(query.plan, String(query.day)).devotion, saved.devotion);
  }
});

test('unknown, repeated and malformed reading parameters fall back to today without reflecting the input', () => {
  const date = new Date('2026-12-26T12:00:00Z');
  const expected = { ...dailyEncouragement(undefined, date), invalid: true };
  for (const value of ['', 'constructor', '__proto__', 'unknown', ['a-long-wait'], ['a-long-wait', 'a-closed-door'], 'a-long-wait&text=private']) {
    assert.deepEqual(dailyEncouragement(value, date), expected);
  }
});

test('all thirty invitation links strip journal text, tracking, progress and fragments before copying', async () => {
  const origin = 'https://example.invalid';
  for (const { slug } of devotions) {
    const { path } = dailyEncouragement(slug);
    const extra = `/learn/encouragement?note=private&reading=${slug}&utm_source=test&completed=1&text=private%20words#journal`;
    assert.equal(invitationPath(path), path);
    assert.equal(invitationPath(extra), path);
    let copied;
    const result = await copyInvitation(extra, origin, async value => { copied = value; });
    assert.deepEqual(result, { copied: true, manual: '' });
    assert.equal(copied, origin + path);
    const fallback = await copyInvitation(extra, origin, async () => { throw new Error('Clipboard blocked'); });
    assert.deepEqual(fallback, { copied: false, manual: origin + path });
  }
  assert.equal(invitationPath('/learn/encouragement?reading=unknown&text=private'), '/learn/encouragement');
  assert.equal(invitationPath('/journal?text=private'), null);
});
