import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const { studies, studyPath, studyHref, studySelection } = await loadModule('../lib/community/studies.ts');
const { groupChannel } = await loadModule('../lib/community/chat.ts');
const { invitationPath, copyInvitation } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/events': await moduleUrl('../lib/community/events.ts'),
  '@/lib/community/conversation': await moduleUrl('../lib/community/conversation.ts'),
});
const { discussionQuestions } = await loadModule('../lib/learn/guidance.ts');
const { pathProgress } = await loadModule('../lib/learn/practice-progress.ts');
const { emptyLibrary, normalizeLibrary, updateReading } = await loadModule('../lib/learn/library.ts');
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const { readingPlans } = await import(devotionsUrl);
const { planReading } = await loadModule('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const plan = readingPlans.find(item => item.slug === 'follow-jesus');
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

// Pin each permanent session to both its passage and a detail the study uses.
const texts = {
  mark: [
    ['Mark 1:35–39', 38, 'the next towns'],
    ['Mark 2:13–17', 17, 'physician'],
    ['Mark 10:46–52', 49, 'Call him.'],
  ],
  psalms: [
    ['Psalm 13:1–6', 3, 'answer me'],
    ['Psalm 23:1–6', 5, 'prepare a table'],
    ['Psalm 119:9–16', 13, 'With my lips'],
  ],
  letters: [
    ['Ephesians 2:4–10', 8, 'gift of God'],
    ['1 Corinthians 12:14–22', 21, 'The eye can’t tell the hand'],
    ['1 Peter 4:8–11', 9, 'hospitable to one another without grumbling'],
  ],
};

test('three distinct groups each use their own study channel and three complete WEB passages in order', () => {
  assert.deepEqual(studies.map(item => item.slug), Object.keys(texts));
  for (const group of studies) {
    assert.equal(groupChannel(group.slug, 'study'), 'study-' + group.slug);
    assert.equal(groupChannel(group.slug, 'prayer'), null);
    assert.equal(group.sessions.length, 3);
    for (const [index, session] of group.sessions.entries()) {
      const [reference, number, detail] = texts[group.slug][index];
      const day = plan.days.findIndex(item => item.slug === session.devotion) + 1;
      const { devotion } = planReading(plan.slug, String(day));
      assert.equal(devotion.passage, reference);
      assert.notEqual(session.practice, devotion.action);
      assert.notEqual(session.prayer, devotion.prayer);
      const verses = getPassage(reference);
      const [, first, last] = reference.match(/:(\d+)–(\d+)$/);
      assert.deepEqual(verses.map(line => Number(line.number)),
        Array.from({ length: Number(last) - Number(first) + 1 }, (_, i) => Number(first) + i));
      assert.ok(verses.every(line => line.text.trim()));
      assert.ok(verses.find(line => line.number === String(number)).text.includes(detail), reference);
    }
  }
});

test('each study has original prompts about the text without requests for private details or posts', () => {
  const sessions = studies.flatMap(group => group.sessions);
  for (const field of ['title', 'observe', 'reflection', 'question', 'prayer', 'practice']) {
    const values = sessions.map(item => item[field].trim());
    assert.ok(values.every(Boolean));
    assert.equal(new Set(values).size, 9);
  }
  for (const session of sessions) {
    assert.match(session.question, /^[^?\r\n]+\?$/);
    assert.ok(!Object.values(discussionQuestions).includes(session.question));
    assert.doesNotMatch(session.question, /https?:|\b(your|email|address|post|publish|upload|send|submit|sign in)\b/i);
  }
});

test('study links default to session one and reject unknown groups, duplicate keys and invalid numbers', () => {
  for (const group of studies) {
    assert.equal(studySelection(group.slug, undefined).number, 1);
    for (const [index, current] of group.sessions.entries()) {
      const number = index + 1;
      const link = studyHref(group.slug, number);
      assert.deepEqual(link, { pathname: '/community/studies', query: { group: group.slug, session: number } });
      assert.deepEqual(studySelection(link.query.group, String(number)), { group, current, number });
    }
    for (const bad of ['', '0', '01', '-1', '4', ' 1', '2x', '2.0', '2&note=private', ['2'], ['1', '3']]) {
      assert.equal(studySelection(group.slug, bad), null);
    }
  }
  for (const slug of [undefined, '', 'peace', 'MARK', 'constructor', ['mark'], ['letters', 'psalms']]) {
    assert.equal(studySelection(slug, '1'), null);
  }
});

test('all nine study invitations preserve only the selected group and session for clipboard and manual copying', async () => {
  const origin = 'https://example.invalid';
  for (const { slug, sessions } of studies) {
    const group = '/community/studies?group=' + slug;
    assert.equal(invitationPath(group), group + '&session=1');
    for (let number = 1; number <= sessions.length; number++) {
      const path = group + '&session=' + number;
      const extra = `/community/studies?draft=private&session=${number}&user=unknown&group=${slug}&joined=1&message=private&completed=2#study-room`;
      assert.equal(invitationPath(path), path);
      assert.equal(invitationPath(extra), path);
      let copied;
      const result = await copyInvitation(extra, origin, async value => { copied = value; });
      assert.deepEqual(result, { copied: true, manual: '' });
      assert.equal(copied, origin + path);
      const fallback = await copyInvitation(extra, origin, async () => { throw new Error('Clipboard blocked'); });
      assert.deepEqual(fallback, { copied: false, manual: origin + path });
    }
  }
  for (const query of ['group=other', 'group=mark&session=4', 'group=psalms&session=01', 'session=1']) {
    assert.equal(invitationPath('/community/studies?' + query + '&draft=private'), '/community/studies');
  }
});

test('private session completions resume the first gap independently of readings, other groups and group membership', () => {
  for (const group of studies) {
    const path = studyPath(group);
    assert.deepEqual(path.ids, [1, 2, 3].map(i => `study:${group.slug}:${i}`));
    const other = studies.filter(item => item !== group).flatMap(item => studyPath(item).ids);
    const existing = ['lesson:gospel', 'devotion:' + group.sessions[0].devotion, ...other];
    for (let mask = 0; mask < 8; mask++) {
      const ids = path.ids.filter((_, n) => mask & (1 << n));
      let state = { ...emptyLibrary, completed: existing };
      for (const id of ids) state = updateReading(state, { kind: 'completed', enabled: true, id });
      const restored = normalizeLibrary(JSON.parse(JSON.stringify(state)));
      const progress = pathProgress(path, restored.completed);
      assert.equal(progress.count, ids.length);
      assert.equal(progress.finished, ids.length === 3);
      assert.equal(progress.next, path.ids.findIndex(id => !ids.includes(id)) + 1);
      for (const id of ids) state = updateReading(state, { kind: 'completed', enabled: false, id });
      assert.deepEqual(state.completed, existing);
    }
    assert.deepEqual(normalizeLibrary({ saved: path.ids }).saved, []);
  }
  const invalid = ['study:psalms:0', 'study:mark:4', 'study:letters:01', 'study:other:1', 'study-mark'];
  assert.deepEqual(normalizeLibrary({ completed: invalid }).completed, []);
});
