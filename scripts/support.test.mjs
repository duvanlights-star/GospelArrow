import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const web = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const readings = JSON.parse(web);
const bible = {
  '@/lib/study/pairs': await moduleUrl('../lib/study/pairs.ts'),
  '@/lib/learn/readings': await moduleUrl('../lib/learn/readings.ts', {
    '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + web).toString('base64'),
  }),
};
const { needs, roles, supportGuide, supportPath } = await loadModule('../lib/support/guides.ts', bible);
const { consent, safeguarding, days, lengths, rotation } = await loadModule('../lib/support/rotation.ts');
const { studySelection } = await loadModule('../lib/community/studies.ts');
const { outreachAction } = await loadModule('../lib/community/outreach.ts');
const { prayerSchedule } = await loadModule('../lib/community/events.ts');
const { leadershipModule } = await loadModule('../lib/leadership/track.ts', {
  ...bible,
  '@/lib/courses/curriculum': await moduleUrl('../lib/courses/curriculum.ts'),
  '@/lib/courses/paths': await moduleUrl('../lib/courses/paths.ts'),
});

const passages = {
  company: ['1 Peter 4:8–11', '9', '1-peter-4-8-11'],
  practical: ['1 John 3:16–18', '18', '1-john-3-16-18'],
  prayer: ['Romans 8:26–27', '26', 'romans-8-26-27'],
  meal: ['Isaiah 58:6–10', '7', 'isaiah-58-6-10'],
  errands: ['Galatians 6:9–10', '10', 'galatians-6-9-10'],
  listening: ['James 1:19–25', '19', 'james-1-19-25'],
};

test('eighteen distinct journeys have private templates, exact WEB excerpts and explorer links', () => {
  assert.deepEqual(roles.map(role => role.id), ['seek', 'help', 'organise']);
  assert.deepEqual(needs.map(need => need.id), Object.keys(passages));
  const copy = new Set();
  for (const { id: role } of roles) for (const { id: need } of needs) {
    const [passage, number, key] = passages[need];
    const guide = supportGuide({ role, need });
    assert.equal(supportPath(role, need), '/churches/support?role=' + role + '&need=' + need);
    assert.equal(guide.invalid, false);
    assert.equal(guide.role.id, role);
    assert.equal(guide.need.id, need);
    assert.equal(guide.scripture.passage, passage);
    const verse = guide.scripture.verse.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    assert.equal(guide.scripture.explore, '/explore?passage=' + key + '&verse=' + verse);
    assert.equal(guide.scripture.verse, passage.split(':')[0] + ':' + number);
    assert.equal(guide.scripture.text, readings[passage].find(verse => verse.number === number).text);
    assert.equal(guide.journey.steps.length, 3);
    for (const item of [guide.journey.title, guide.journey.message, ...guide.journey.steps]) {
      assert.ok(item.trim() && !copy.has(item), item);
      copy.add(item);
    }
    assert.doesNotMatch(guide.journey.message, /https?:|@|\d{3}|\[|\]/);
  }
});

test('journeys resolve to an existing study session, prayer group, outreach action or leadership module', () => {
  for (const { id: role } of roles) for (const { id: need } of needs) {
    const { journey } = supportGuide({ role, need });
    const { pathname, searchParams, origin } = new URL(journey.link, 'https://example.org');
    assert.equal(origin, 'https://example.org');
    if (role === 'help') {
      assert.equal(pathname, '/community/outreach');
      assert.ok(outreachAction(searchParams.get('action')));
    } else if (role === 'organise') {
      assert.equal(pathname, '/churches/leadership');
      assert.ok(searchParams.has('module'));
      assert.equal(leadershipModule(searchParams.get('module')).invalid, false);
    } else if (need === 'prayer') {
      assert.equal(pathname, '/community/groups');
      assert.ok(prayerSchedule.some(item => item.group === searchParams.get('group')));
    } else {
      assert.equal(pathname, '/community/studies');
      assert.ok(studySelection(searchParams.get('group'), searchParams.get('session')));
    }
  }
});

test('malformed, inherited and duplicate parameters fall back independently without reflecting inputs', () => {
  const fallback = supportGuide({});
  assert.equal(fallback.role.id, 'seek');
  assert.equal(fallback.need.id, 'company');
  assert.equal(fallback.invalid, false);
  for (const value of ['constructor', '__proto__', 'private@example.org', '', ['help'], ['prayer', 'company']]) {
    assert.deepEqual(supportGuide({ role: value, need: 'prayer' }), { ...supportGuide({ need: 'prayer' }), invalid: true });
    assert.deepEqual(supportGuide({ need: value, role: 'organise' }), { ...supportGuide({ role: 'organise' }), invalid: true });
  }
});

test('offline turns rotate fairly, keep one-adult plans single and include consent and review', () => {
  assert.deepEqual(lengths.map(item => item.value), ['1', '2', '4']);
  assert.equal(days.length, 8);
  for (const { id: need } of needs) {
    const { plan, journey } = supportGuide({ need });
    for (const { value } of lengths) for (const day of days) for (const paired of [true, false]) {
      const { turns, text, summary, cover } = rotation(plan, value, day, paired);
      assert.equal(turns.length, Number(value));
      assert.equal(turns.length, text.match(/\[ \]/g).length);
      assert.ok(summary.includes(day));
      for (const [index, turn] of turns.entries()) {
        assert.equal(turn.lead, paired ? (index % 2 ? 'Adult B' : 'Adult A') : 'Agreed adult');
        assert.equal(turn.backup, paired ? (index % 2 ? 'Adult A' : 'Adult B') : null);
        assert.ok(text.includes(turn.label + ' · ' + turn.lead));
      }
      for (const line of [...Object.values(plan), summary, consent, cover, safeguarding]) assert.ok(text.includes(line), line);
      assert.ok(!text.includes(journey.message));
      assert.doesNotMatch(text, /https?:|@|role=|need=/);
    }
  }
});

test('only allowlisted timing choices enter downloads', () => {
  const { plan } = supportGuide({});
  const expected = rotation(plan, '1', 'Agree locally', false);
  for (const duration of ['-1', '9999', '0', '1.1', 'private']) {
    assert.deepEqual(rotation(plan, duration, 'private@example.org', false), expected);
  }
});
