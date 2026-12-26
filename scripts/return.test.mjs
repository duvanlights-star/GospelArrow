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
const { devotions } = await loadModule('../lib/learn/devotions.ts');
const paths = { weeks, challenges: challenges.map(challengePath), journeys: journeys.map(journeyPath),
  studies: studies.map(studyPath), readings: devotions.map(item => 'devotion:' + item.slug) };

const complete = (state,id) => updateReading(state, { kind:'completed', id, enabled: true });
const select = state => resumeActivity(paths,state);

test('the most recently progressed unfinished activity wins, including after undo', () => {
  const older = complete(emptyLibrary, paths.journeys[1].ids[0]);
  const step = complete(older, paths.studies[2].ids[0]);
  assert.equal(select(step).href, '/community/studies?group=letters&session=2');
  const done = paths.studies[2].ids.slice(1).reduce(complete, step);
  assert.equal(select(done).href, '/learn/journeys?journey=gratitude&stage=2');
  const undone = updateReading(done, { kind:'completed', id: paths.studies[2].ids[1], enabled:false });
  assert.equal(select(undone).href, '/community/studies?group=letters&session=2');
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

test('each challenge, journey, study and the devotional cycle have a real next URL', () => {
  for (const [tracks, prefix, key] of [[paths.challenges,'/learn?section=challenges&challenge=', 'step'],
    [paths.journeys,'/learn/journeys?journey=', 'stage'], [paths.studies,'/community/studies?group=', 'session']]) {
    for (const path of tracks) {
      const current = complete(emptyLibrary, path.ids[1]);
      assert.equal(select(current).href, prefix + path.slug + '&' + key + '=1');
      assert.equal(select(path.ids.reduce(complete,emptyLibrary)),null);
    }
  }
  assert.equal(select(complete(emptyLibrary,paths.readings[0])).href,'/learn?section=plans&plan=follow-jesus&day=2');
  assert.equal(select(paths.readings.reduce(complete,emptyLibrary)),null);
});

test('unrecognised links, invalid steps, journal text and activity in other areas cannot become a return link', () => {
  const invalid = ['week:unknown:1','week:come-and-see:0','week:come-and-see:4','week:come-and-see','guide:come-and-see:2',
    'guide:come-and-see?private=1','journal:answered','chat:msg','//external.example'];
  assert.deepEqual(normalizeLibrary({saved: invalid, completed:invalid}),emptyLibrary);
  assert.equal(select({saved: invalid, completed:[...invalid, 'quiz:meeting-jesus', 'outreach:listen']}),null);
  assert.deepEqual(normalizeLibrary({saved:['week:come-and-see:1'],completed:['guide:come-and-see']}),emptyLibrary);
});
