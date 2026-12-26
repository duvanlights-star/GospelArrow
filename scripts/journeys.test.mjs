import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const { journeys, journeyPath, journeyHref, journeyCatalogue } = await loadModule('../lib/learn/journeys.ts');
const { pathProgress, selectedStep } = await loadModule('../lib/learn/practice-progress.ts');
const { challenges } = await loadModule('../lib/learn/practice.ts');
const eventsUrl = await moduleUrl('../lib/community/events.ts');
const { prayerSchedule } = await import(eventsUrl);
const { invitationPath } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/events': eventsUrl,
  '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
});
const { emptyLibrary, updateReading, normalizeLibrary } = await loadModule('../lib/learn/library.ts');
const contentUrl = await moduleUrl('../lib/learn/content.ts');
const defaultsUrl = await moduleUrl('../lib/learn/defaults.ts', { '@/lib/learn/content': contentUrl });
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const scheduleUrl = await moduleUrl('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const guidanceUrl = await moduleUrl('../lib/learn/guidance.ts');
const { readingPlans } = await import(devotionsUrl);
const { planHref, planReading } = await import(scheduleUrl);
const { readingDiscussion } = await loadModule('../components/community/readingDiscussion.ts', {
  '@/lib/learn/defaults': defaultsUrl,
  '@/lib/learn/devotions': devotionsUrl,
  '@/lib/learn/guidance': guidanceUrl,
  '@/lib/learn/reading-schedule': scheduleUrl,
});
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage, devotionVerse } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});
const plan = readingPlans.find(item => item.slug === 'follow-jesus');

// These numbers are already part of a reader's progress. A change to the
// underlying reading sequence needs an explicit review of saved stage IDs.
const passages = {
  peace: ['Psalm 23:1–6', 'Matthew 6:5–8', 'James 1:19–25', 'Proverbs 15:1–4', 'Romans 12:14–18'],
  gratitude: ['Ephesians 2:4–10', 'John 15:1–8', '1 Corinthians 12:14–22', 'Psalm 13:1–6', 'Galatians 5:22–26'],
  neighbours: ['Mark 2:13–17', 'Mark 10:46–52', 'James 2:1–5', 'Luke 14:12–14', '1 Peter 4:8–11'],
};

test('three journeys each start at the prayer group’s own passage and add five distinct practices', () => {
  assert.deepEqual(journeys.map(item => item.slug), Object.keys(passages));
  const stages = journeys.flatMap(item => item.stages);
  for (const field of ['title', 'reflection', 'practice', 'prayer', 'devotion']) {
    assert.ok(stages.every(item => item[field].trim()));
    assert.equal(new Set(stages.map(item => item[field])).size, 15, field);
  }
  const previous = new Set(challenges.flatMap(item => item.steps.map(step => step.practice)));
  for (const journey of journeys) {
    assert.ok(journey.title.trim() && journey.description.trim());
    assert.match(journey.closing, /\?$/);
    assert.equal(journey.stages.length, 5);
    const event = prayerSchedule.find(item => item.group === journey.slug);
    assert.equal(event?.passage, passages[journey.slug][0]);
    for (const stage of journey.stages) {
      assert.equal(previous.has(stage.practice), false);
      assert.doesNotMatch(stage.practice, /https?:|\b(post|upload|publish|register|submit|email|sign in)\b/i);
    }
  }
});

test('each stage pairs its WEB excerpt and full passage with the permanent devotional and its own discussion', () => {
  for (const journey of journeys) {
    for (const [index, stage] of journey.stages.entries()) {
      const day = plan.days.findIndex(item => item.slug === stage.devotion) + 1;
      assert.ok(day > 0, stage.devotion);
      const devotion = planReading(plan.slug, String(day)).devotion;
      assert.equal(devotion.passage, passages[journey.slug][index]);
      assert.notEqual(stage.reflection, devotion.reflection);
      assert.notEqual(stage.practice, devotion.action);
      assert.notEqual(stage.prayer, devotion.prayer);
      const verses = getPassage(devotion.passage);
      const [, first, last] = devotion.passage.match(/:(\d+)–(\d+)$/);
      assert.deepEqual(verses.map(line => Number(line.number)),
        Array.from({ length: Number(last) - Number(first) + 1 }, (_, i) => Number(first) + i));
      const excerpt = devotionVerse(devotion);
      assert.ok(excerpt?.text && verses.map(line => line.text).join(' ').includes(excerpt.text));
      const id = 'devotion:' + stage.devotion;
      const prompt = readingDiscussion(id);
      assert.equal(prompt.id, id);
      assert.equal(prompt.context, 'selected');
      assert.equal(prompt.passage, devotion.passage);
      assert.match(prompt.question, /\?$/);
      assert.deepEqual(prompt.href, planHref(plan, day));
    }
  }
});

test('public stage links are separate from progress identifiers and select only valid stage numbers', () => {
  assert.deepEqual(journeyCatalogue, { pathname: '/learn/journeys' });
  for (const journey of journeys) {
    const path = journeyPath(journey);
    assert.equal(selectedStep(undefined, path.ids.length), 1);
    for (const invalid of ['0', '6', '00', '01', '2.0', '1a', ' 1', ['1'], ['1', '2']]) {
      assert.equal(selectedStep(invalid, path.ids.length), null);
    }
    for (const [i, id] of path.ids.entries()) {
      const link = journeyHref(journey.slug, i + 1);
      assert.equal(id, `journey:${journey.slug}:${i + 1}`);
      assert.deepEqual(link, { pathname: '/learn/journeys', query: { journey: journey.slug, stage: i + 1 } });
      assert.equal(selectedStep(String(link.query.stage), path.ids.length), i + 1);
    }
  }
});

test('all stage combinations resume at the first gap and ignore other journeys, devotions and challenges', () => {
  for (const journey of journeys) {
    const path = journeyPath(journey);
    const unrelated = [
      ...journeys.filter(item => item.slug !== journey.slug).flatMap(item => journeyPath(item).ids),
      ...journey.stages.map(stage => 'devotion:' + stage.devotion),
      'step:loving-neighbours:1', 'quiz:prayer-and-faith', 'lesson:spirit',
    ];
    for (let mask = 0; mask < 2 ** path.ids.length; mask++) {
      const completed = path.ids.filter((_, n) => mask & (1 << n));
      const actual = pathProgress(path, [...completed, ...completed, ...unrelated]);
      assert.equal(actual.count, completed.length);
      assert.equal(actual.finished, completed.length === path.ids.length);
      assert.equal(actual.next, path.ids.findIndex(id => !completed.includes(id)) + 1);
    }
    for (const [i, id] of path.ids.entries()) {
      const undone = pathProgress(path, path.ids.filter(other => other !== id));
      assert.deepEqual(undone, { count: 4, next: i + 1, finished: false });
    }
  }
});

test('only valid stage IDs persist as completions and public invitations omit the reader’s progress', () => {
  for (const journey of journeys) {
    const path = journeyPath(journey);
    let state = emptyLibrary;
    for (const id of path.ids) {
      state = updateReading(state, { kind: 'completed', id, enabled: true });
    }
    const restored = normalizeLibrary(JSON.parse(JSON.stringify(state)));
    assert.deepEqual(restored.completed, [...path.ids].reverse());
    const undone = updateReading(restored, { kind: 'completed', id: path.ids[1], enabled: false });
    assert.equal(pathProgress(path, undone.completed).next, 2);
    assert.deepEqual(normalizeLibrary({ saved: path.ids }).saved, []);
    const invite = '/learn/journeys?journey=' + journey.slug;
    assert.equal(invitationPath(invite + '&stage=4&completed=3#stage'), invite);
    const group = '/community/groups?group=' + journey.slug;
    assert.equal(invitationPath(group), group);
  }
  const invalid = ['journey:peace:6', 'journey:gratitude:0', 'journey:neighbours:01', 'journey:unknown:1'];
  assert.deepEqual(normalizeLibrary({ completed: invalid }).completed, []);
});
