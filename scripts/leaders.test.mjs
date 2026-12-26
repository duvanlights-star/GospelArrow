import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const curriculum = await moduleUrl('../lib/courses/curriculum.ts');
const { courses, courseIds } = await import(curriculum);
const web = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const passages = JSON.parse(web);
const { leaderResources, resourceText } = await loadModule('../lib/leaders/resources.ts', {
  '@/lib/courses/curriculum': curriculum,
  '@/lib/courses/paths': await moduleUrl('../lib/courses/paths.ts'),
  '@/lib/learn/readings': await moduleUrl('../lib/learn/readings.ts', {
    '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + web).toString('base64'),
  }),
});
const site = 'https://example.org';

test('all twelve studies have a matched care note, mentor link and continuous 30, 45 and 60 minute plans', () => {
  const care = new Set();
  for (const course of courseIds) {
    for (const [index, item] of courses[course].lessons.entries()) {
      const lesson = String(index + 1);
      for (const duration of [30, 45, 60]) {
        const resource = leaderResources({ course, lesson, duration: String(duration) }, site);
        assert.equal(resource.invalid, false);
        assert.equal(resource.selected, item);
        assert.equal(resource.study, '/courses/' + course + '/' + lesson);
        assert.equal(resource.mentorship, '/mentorship?course=' + course + '&lesson=' + lesson);
        assert.equal(resource.path, '/churches/leaders?course=' + course + '&lesson=' + lesson + '&duration=' + duration);
        assert.ok(resource.prepare.includes(item.leader));
        care.add(resource.care);
        let minute = 0;
        for (const stage of resource.stages) {
          assert.equal(stage.start, minute);
          assert.ok(stage.end > minute && stage.cue.length);
          minute = stage.end;
        }
        assert.equal(minute, duration);
        assert.deepEqual(resource.stages.map(stage => stage.prompt).filter(Boolean),
          [item.observe, item.explore, item.discuss, item.practice, item.prayer]);
      }
    }
  }
  assert.equal(care.size, 12);
});

test('printable texts include the complete WEB reading and keep facilitation notes out of handouts', () => {
  const files = new Set();
  for (const course of courseIds) {
    for (const [index, item] of courses[course].lessons.entries()) {
      const choice = { course, lesson: String(index + 1) };
      const resource = leaderResources(choice, site);
      assert.deepEqual(resource.passage, passages[item.passage]);
      assert.ok(resource.passage.length);
      const leader = resourceText(resource, 'leader');
      const participant = resourceText(resource, 'participant');
      for (const file of Object.values(resource.filenames)) {
        assert.match(file, /^gospelarrow-(leader|participant)-[a-z]+-[1-4](-45min)?\.txt$/);
        files.add(file);
      }
      for (const text of [leader, participant]) {
        for (const value of ['World English Bible', item.title, item.passage, item.context, item.observe, item.explore,
          item.discuss, item.practice, item.prayer, site + resource.study]) assert.ok(text.includes(value), item.title);
        const passage = passages[item.passage].map(verse => verse.number + '  ' + verse.text).join('\r\n');
        assert.ok(text.includes(passage), item.passage);
      }
      for (const note of [item.leader, resource.care, item.mentor, resource.mentorshipUrl, 'Timed discussion']) {
        assert.ok(leader.includes(note));
        assert.ok(!participant.includes(note));
      }
      assert.ok(participant.includes('One question I still have'));
      assert.ok(!leader.includes('One question I still have'));
      const extended = leaderResources({ ...choice, duration: '60' }, site);
      assert.equal(resourceText(extended, 'participant'), participant);
      assert.notEqual(resourceText(extended, 'leader'), leader);
    }
  }
  assert.equal(files.size, 24);
});

test('invalid or repeated values use independent defaults and do not enter resource files', () => {
  const initial = leaderResources({}, site);
  assert.equal(initial.path, '/churches/leaders?course=promise&lesson=1&duration=45');
  assert.equal(initial.invalid, false);
  for (const query of [
    { course: ['jesus', 'church'], lesson: ['2'], duration: ['30', '60'] },
    { course: 'constructor', lesson: '04', duration: '0' },
    { course: 'private-test', lesson: '9', duration: '45?private-test' },
  ]) {
    const invalid = leaderResources(query, 'https://private-test:secret@example.org/?private-test#private-test');
    assert.equal(invalid.invalid, true);
    assert.equal(invalid.path, initial.path);
    for (const audience of ['leader', 'participant']) {
      assert.equal(resourceText(invalid, audience), resourceText(initial, audience));
    }
  }
  const partial = leaderResources({ course: 'church', lesson: '3', duration: '90' }, site);
  assert.equal(partial.path, '/churches/leaders?course=church&lesson=3&duration=45');
  assert.equal(partial.invalid, true);
});
