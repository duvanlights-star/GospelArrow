import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './load-module.mjs';

const { guideLink, guideProgress, resumeActivity } = await loadModule('../lib/learn/return.ts');
const { emptyLibrary, updateReading, normalizeLibrary } = await loadModule('../lib/learn/library.ts');
const { weeks } = await loadModule('../lib/learn/weeks.ts');
const { challenges } = await loadModule('../lib/learn/practice.ts');
const { challengePath } = await loadModule('../lib/learn/practice-progress.ts');
const { journeys, journeyPath } = await loadModule('../lib/learn/journeys.ts');
const { studies, studyPath } = await loadModule('../lib/community/studies.ts');
const { readingPlans } = await loadModule('../lib/learn/devotions.ts');
const paths = { weeks, challenges: challenges.map(challengePath), journeys: journeys.map(journeyPath),
  studies: studies.map(studyPath), plans: readingPlans.map(({ slug, title, days }) => ({
    slug, title, ids: days.map(item => 'devotion:' + item.slug),
  })) };

const complete = (state,id) => updateReading(state, { kind:'completed', id, enabled: true });
const select = state => resumeActivity(paths,state);

test('the most recently progressed unfinished activity wins, including after undo', () => {
  const older = complete(emptyLibrary, paths.journeys[1].ids[0]);
  const step = complete(older, paths.studies[2].ids[0]);
  assert.equal(select(step).href, '/community/studies?group=letters&session=2#study-session');
  const done = paths.studies[2].ids.slice(1).reduce(complete, step);
  assert.equal(select(done).href, '/learn/journeys?journey=gratitude&stage=2#journey-stage');
  const undone = updateReading(done, { kind:'completed', id: paths.studies[2].ids[1], enabled:false });
  assert.equal(select(undone).href, '/community/studies?group=letters&session=2#study-session');
  assert.equal(select(updateReading(undone, {kind:'reset'})), null);
});

test('each weekly guide resumes at its first gap, saves independently and keeps the right fragment', () => {
  for (const {slug} of weeks) {
    const saved = updateReading(emptyLibrary, { kind:'saved', id:'guide:' + slug, enabled: true });
    assert.equal(select(saved).href, '/learn/week?guide=' + slug);
    const later = complete(saved, 'week:' + slug + ':3');
    assert.deepEqual(guideProgress(slug, later.completed), {values:[false,false,true],count:1,next:1});
    const second = complete(later, 'week:' + slug + ':1');
    assert.equal(select(second).href, guideLink(slug, 2));
    assert.ok(select(second).href.endsWith('#practice-2'));
    assert.equal(select(complete(second, 'week:' + slug + ':2')), null);
  }
});

test('each challenge, journey and study has a real next URL', () => {
  for (const [tracks, prefix, key, hash] of [[paths.challenges,'/learn?section=challenges&challenge=', 'step', ''],
    [paths.journeys,'/learn/journeys?journey=', 'stage', '#journey-stage'], [paths.studies,'/community/studies?group=', 'session', '#study-session']]) {
    for (const path of tracks) {
      const current = complete(emptyLibrary, path.ids[1]);
      assert.equal(select(current).href, prefix + path.slug + '&' + key + '=1' + hash);
      assert.equal(select(path.ids.reduce(complete,emptyLibrary)),null);
    }
  }
});

test('shared devotional marks offer both applicable plans at the first unread day for all seven-day combinations', () => {
  const [short, long] = paths.plans;
  assert.deepEqual(short.ids, long.ids.slice(0, 7));
  assert.equal(long.ids.length, 30);
  for (let mask = 1; mask < 128; mask++) {
    const state = short.ids.filter((_, n) => mask & (1 << n)).reduce(complete, emptyLibrary);
    const day = long.ids.findIndex(id => !state.completed.includes(id)) + 1;
    const original = JSON.stringify(state);
    const activity = select(state);
    const expected = day > 7 ? [long] : [short, long];
    assert.deepEqual(activity.plans, expected.map(plan => ({
      title: plan.title, detail: 'Day ' + day + ' of ' + plan.ids.length,
      href: '/learn?section=plans&plan=' + plan.slug + '&day=' + day,
    })));
    assert.equal(JSON.stringify(state), original);
  }
});

test('a later devotional leaves Meet Jesus untouched and shared marks never override a newer activity', () => {
  const [short, long] = paths.plans;
  for (const id of long.ids.slice(7)) {
    const activity = select(complete(emptyLibrary, id));
    assert.deepEqual(activity.plans, [{
      title: 'Follow Jesus', detail: 'Day 1 of 30', href: '/learn?section=plans&plan=follow-jesus&day=1',
    }]);
  }
  const partial = complete(complete(emptyLibrary, short.ids[0]), long.ids[11]);
  assert.equal(select(partial).plans.length, 2);
  const study = complete(partial, paths.studies[0].ids[0]);
  assert.equal(select(study).href, '/community/studies?group=mark&session=2#study-session');
  const done = long.ids.reduce(complete, study);
  assert.equal(select(done).href, select(study).href);
  const undone = updateReading(done, { kind: 'completed', id: short.ids[2], enabled: false });
  assert.deepEqual(select(undone).plans.map(item => item.detail), ['Day 3 of 7', 'Day 3 of 30']);
  assert.equal(select(long.ids.reduce(complete, emptyLibrary)), null);
  assert.equal(select(complete(emptyLibrary, 'devotion:no-longer-published')), null);
});

test('unrecognised links, invalid steps, journal text and activity in other areas cannot become a return link', () => {
  const invalid = ['week:unknown:1','week:come-and-see:0','week:come-and-see:4','week:come-and-see','guide:come-and-see:2',
    'guide:come-and-see?private=1','journal:answered','chat:msg','//external.example'];
  assert.deepEqual(normalizeLibrary({saved: invalid, completed:invalid}),emptyLibrary);
  assert.equal(select({saved: invalid, completed:[...invalid, 'quiz:meeting-jesus', 'outreach:listen']}),null);
  assert.deepEqual(normalizeLibrary({saved:['week:come-and-see:1'],completed:['guide:come-and-see']}),emptyLibrary);
});
