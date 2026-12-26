import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const eventsUrl = await moduleUrl('../lib/community/events.ts');
const {
  eventCalendar, eventOccurrence, eventPath, eventStatus, eventTime, upcomingEvents,
} = await import(eventsUrl);
const { copyInvitation } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/events': eventsUrl,
  '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
});
const passages = JSON.parse(await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8'));

test('one prayer time per group in chronological order across a year boundary', () => {
  const events = upcomingEvents(new Date('2026-12-30T00:00:00Z'));
  assert.deepEqual(events.map(event => [event.group, event.title, event.startsAt]), [
    ['gratitude', 'Giving thanks', '2026-12-31T12:00:00.000Z'],
    ['neighbours', 'Love for neighbours', '2027-01-02T09:00:00.000Z'],
    ['peace', 'Peace in hard times', '2027-01-05T19:00:00.000Z'],
  ]);
  for (const event of events) {
    assert.equal(Date.parse(event.endsAt) - Date.parse(event.startsAt), 15 * 60_000);
    assert.ok(passages[event.passage]?.length, event.passage);
    assert.ok(event.read && event.pray && event.respond);
    assert.equal(event.path, '/community/events?event=' + event.group + '&date=' + event.date);
    assert.equal(eventPath(event), event.path);
    const url = new URL(event.path, 'https://example.org');
    assert.deepEqual(eventOccurrence(url.searchParams.get('event'), url.searchParams.get('date')), event);
  }
});

test('the first event stays current through its last millisecond and rolls forward at the end', () => {
  const peace = eventOccurrence('peace', '2026-12-29');
  for (const [time, status] of [
    ['18:59:59.999', 'upcoming'], ['19:00:00.000', 'in-progress'],
    ['19:14:59.999', 'in-progress'], ['19:15:00.000', 'ended'],
  ]) {
    const now = new Date('2026-12-29T' + time + 'Z');
    assert.equal(eventStatus(peace, now), status);
    const events = upcomingEvents(now);
    if (status === 'ended') {
      assert.equal(events[0].group, 'gratitude');
      assert.deepEqual(events[2], eventOccurrence('peace', '2027-01-05'));
    } else {
      assert.deepEqual(events[0], peace);
    }
  }
});

test('invites pin exact dates, including old and leap-day events, and reject malformed queries', () => {
  const leap = eventOccurrence('gratitude', '2024-02-29');
  assert.equal(leap.startsAt, '2024-02-29T12:00:00.000Z');
  assert.equal(eventStatus(leap, new Date('2026-12-29')), 'ended');
  for (const group of [null, undefined, 'toString', 'constructor', 'unknown', ['peace']]) {
    assert.equal(eventOccurrence(group, '2026-12-29'), null);
  }
  for (const date of [
    undefined, ['2026-12-29'], '2026-12-28', '2026-02-31', '2026-13-01',
    '2026-2-3', '2026-12-29T19:00Z', '2026-12-29\r\nX:1', '2026-12-29&other=1',
  ]) assert.equal(eventOccurrence('peace', date), null);
});

test('copied links retain only the public occurrence, even in the manual-copy fallback', async () => {
  const origin = 'https://example.org';
  const event = eventOccurrence('neighbours', '2027-01-02');
  const path = event.path + '&saved=1&draft=private#unrelated';
  let link;
  const success = await copyInvitation(path, origin, async value => { link = value; });
  assert.equal(success.copied, true);
  assert.equal(link, origin + event.path);
  const failed = await copyInvitation(path, origin, async () => { throw new Error('Clipboard blocked'); });
  assert.equal(failed.manual, link);
});

test('local display adapts to daylight saving and calendar-day changes without moving the UTC invite', () => {
  const before = eventOccurrence('peace', '2026-03-03');
  const after = eventOccurrence('peace', '2026-03-10');
  assert.equal(eventTime(before, 'America/New_York').time, '14:00–14:15');
  assert.equal(eventTime(after, 'America/New_York').time, '15:00–15:15');
  assert.equal(eventTime(after).time, '19:00–19:15');
  assert.equal(eventTime(after, 'Asia/Kathmandu').time, '00:45–01:00');
  assert.equal(eventTime(after, 'Asia/Kathmandu').day, '11');
  assert.equal(after.date, '2026-03-10');
});

test('download is a single portable iCalendar event with a stable UID, UTC bounds and public links', () => {
  const origin = 'https://example.org';
  const created = new Date('2026-12-25T01:02:03.456Z');
  for (const event of upcomingEvents(created)) {
    const file = eventCalendar(event, origin, created);
    assert.ok(file.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
    assert.ok(file.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'));
    assert.doesNotMatch(file, /(?<!\r)\n|\r(?!\n)|\uFFFD/);
    assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
    const lines = file.replaceAll('\r\n ', '').split('\r\n');
    assert.equal(lines.filter(line => line === 'BEGIN:VEVENT').length, 1);
    assert.ok(lines.includes('DTSTAMP:20261225T010203Z'));
    assert.ok(lines.includes('DTSTART:' + event.startsAt.replace(/[-:]/g, '').replace('.000', '')));
    assert.ok(lines.includes('DTEND:' + event.endsAt.replace(/[-:]/g, '').replace('.000', '')));
    assert.ok(lines.includes('URL:' + origin + event.path));
    assert.ok(lines.find(line => line.startsWith('DESCRIPTION:')).includes(event.passage));
    const uid = lines.find(line => line.startsWith('UID:'));
    assert.ok(uid.includes(event.group + '-' + event.date));
    assert.ok(eventCalendar(event, origin, new Date('2026-12-26')).includes(uid));
    assert.doesNotMatch(file, /RRULE|ORGANIZER|ATTENDEE|VALARM/);
  }
});
