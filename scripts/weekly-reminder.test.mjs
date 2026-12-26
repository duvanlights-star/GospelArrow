import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { weeklyReminder } = await loadModule('../lib/learn/weekly-reminder.ts');
function configuredReminder(origin) {
  return (now, day, time) => weeklyReminder(now, day, time, origin);
}

const reminder = configuredReminder('https://gospelarrow.example/start?invite=old#private');
const unfold = calendar => calendar.replace(/\r\n /g, '');
const line = (calendar, key) => unfold(calendar).split('\r\n').find(item => item.startsWith(key + ':'));

test('the first reading is strictly upcoming including the minute and year boundaries', () => {
  const before = new Date(2026, 11, 31, 23, 58, 59, 999);
  const { first, last, calendar } = reminder(before, 4, '23:59');
  assert.deepEqual(first, new Date(2026, 11, 31, 23, 59));
  assert.deepEqual(last, new Date(2027, 0, 21, 23, 59));
  assert.equal(line(calendar, 'DTSTART'), 'DTSTART:20261231T235900');
  assert.equal(line(calendar, 'DURATION'), 'DURATION:PT10M');
  assert.deepEqual(reminder(first, 4, '23:59').first, new Date(2027, 0, 7, 23, 59));
  assert.deepEqual(reminder(first, 5, '00:00').first, new Date(2027, 0, 1));
  assert.equal(before.getTime() + 1, first.getTime());
});

test('all seven weekdays wrap correctly across a leap day', () => {
  const now = new Date(2028, 1, 28, 12);
  for (let day = 0; day < 7; day++) {
    const { first, last } = reminder(now, day, '08:05');
    assert.equal(first.getDay(), day);
    assert.ok(first > now && first <= new Date(2028, 2, 6, 12));
    assert.deepEqual(last, new Date(2028, first.getMonth(), first.getDate() + 21, 8, 5));
  }
  assert.deepEqual(reminder(now, 2, '08:05').first, new Date(2028, 1, 29, 8, 5));
});

test('the file imports as a single four-week personal series with only the configured reading URL', () => {
  const clock = new Date(2026, 11, 25, 16, 5, 6);
  const { calendar } = reminder(clock, 0, '09:00');
  assert.ok(calendar.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(calendar.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'));
  assert.equal(calendar.match(/BEGIN:VEVENT/g)?.length, 1);
  assert.equal(line(calendar, 'DTSTAMP'), 'DTSTAMP:' + clock.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z');
  assert.equal(line(calendar, 'DTSTART'), 'DTSTART:20261227T090000');
  assert.equal(line(calendar, 'RRULE'), 'RRULE:FREQ=WEEKLY;COUNT=4');
  assert.equal(line(calendar, 'DURATION'), 'DURATION:PT10M');
  assert.equal(line(calendar, 'CLASS'), 'CLASS:PRIVATE');
  assert.deepEqual(unfold(calendar).match(/https?:\/\/\S+/g), ['https://gospelarrow.example/learn/week']);
  assert.doesNotMatch(calendar, /VALARM|ATTENDEE|ORGANIZER|METHOD:|mailto:|TZID=|DTEND:|EXDATE:/i);
  const uid = line(calendar, 'UID');
  assert.ok(uid);
  assert.equal(line(reminder(new Date(2026, 11, 26), 0, '09:00').calendar, 'UID'), uid);
  assert.notEqual(line(reminder(clock, 0, '09:01').calendar, 'UID'), uid);
});

test('floating readings follow local clock changes and avoid missing one of the four dates', t => {
  const initialZone = process.env.TZ;
  t.after(() => {
    if (initialZone === undefined) delete process.env.TZ;
    else process.env.TZ = initialZone;
  });
  process.env.TZ = 'America/New_York';
  const now = new Date(2027, 2, 6, 23, 55);
  const { first, last, calendar } = reminder(now, 0, '09:00');
  assert.equal(line(calendar, 'DTSTART'), 'DTSTART:20270307T090000');
  assert.deepEqual(last, new Date(2027, 2, 28, 9));
  assert.equal(last - first, (21 * 24 - 1) * 3_600_000);
  assert.match(reminder(now, 0, '02:30').error, /clocks change/);
  process.env.TZ = 'Europe/London';
  assert.match(reminder(new Date(2027, 2, 27), 0, '01:30').error, /clocks change/);
  const autumn = reminder(new Date(2027, 9, 22), 6, '09:00');
  assert.equal(autumn.last - autumn.first, (21 * 24 + 1) * 3_600_000);
  assert.equal(line(autumn.calendar, 'DTSTART'), 'DTSTART:20271023T090000');
});

test('incomplete or invalid choices never produce a download', () => {
  for (const day of [-1, 7, 1.5, '1', NaN]) assert.ok(reminder(new Date(), day, '09:00').error);
  for (const value of ['', '9:00', '24:00', '09:60', '10:00:30', '12:00\r\nATTENDEE:test', null]) {
    assert.ok(reminder(new Date(), 1, value).error);
  }
  assert.ok(reminder(new Date(NaN), 1, '12:00').error);
});

test('long configured URLs fold on CRLF boundaries without breaking the link', async () => {
  const origin = 'https://' + 'a'.repeat(60) + '.' + 'b'.repeat(60) + '.' + 'c'.repeat(50) + '.example';
  const generate = configuredReminder(origin);
  const { calendar } = generate(new Date(2026, 11, 25), 6, '20:00');
  assert.ok(calendar.includes('\r\n '));
  assert.ok(calendar.split('\r\n').every(value => Buffer.byteLength(value) <= 75));
  assert.doesNotMatch(calendar.replaceAll('\r\n', ''), /[\r\n]/);
  assert.equal(line(calendar, 'URL'), 'URL:' + origin + '/learn/week');
});

test('missing or local configuration never inserts an address from the visitor’s browser', async () => {
  for (const origin of [undefined, 'not a URL', 'file:///home', 'http://localhost:3000', 'https://localhost', 'https://127.0.0.1']) {
    const generate = configuredReminder(origin);
    const { calendar } = generate(new Date(2026, 11, 25), 3, '10:15');
    assert.ok(calendar);
    assert.doesNotMatch(calendar, /URL:|localhost|127\.0\.0\.1/);
  }
});

test('a server-only Vercel production host supplies the direct weekly link with no credentials or preview parameters', async () => {
  const { resolveSiteUrl } = await loadModule('../lib/seo.ts');
  const origin = resolveSiteUrl({VERCEL_PROJECT_PRODUCTION_URL:'gospel-arrow.vercel.app', VERCEL_URL:'preview.example.com'});
  for (const host of [origin, 'https://reader:sample@gospel-arrow.vercel.app/start?guide=a#draft']) {
    const { calendar } = weeklyReminder(new Date(2026, 11, 26), 1, '09:00', host);
    assert.equal(line(calendar, 'URL'), 'URL:https://gospel-arrow.vercel.app/learn/week');
    assert.doesNotMatch(calendar, /reader:sample|preview\.example|#draft|guide=a/);
  }
});
