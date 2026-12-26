import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const conversations = await moduleUrl('../lib/community/conversation.ts');
const { starters, starterId, conversationPrompt, starterDraft } = await import(conversations);
const { copyInvitation, invitationPath } = await loadModule('../lib/community/invitations.ts', {
  '@/lib/community/conversation': conversations,
  '@/lib/community/events': await moduleUrl('../lib/community/events.ts'),
});
const { safeLoginDestination } = await loadModule('../lib/auth/destination.ts');
const { quizzes, challenges } = await loadModule('../lib/learn/practice.ts');
const reading = {
  id: 'lesson:gospel', passage: 'Luke 19:1–10', question: 'What did Jesus say to Zacchaeus?', context: 'selected',
};

test('reading invitations stay with the exact passage and generic sign-in stays simple', () => {
  const prompt = conversationPrompt(reading, 'reading');
  assert.equal(prompt.draft, reading.question + ' (' + reading.passage + ')');
  assert.equal(prompt.returnPath, '/community?discuss=lesson:gospel');
  assert.equal(invitationPath(prompt.invitation), '/community?discuss=lesson%3Agospel');
  for (const context of ['daily', 'unavailable']) {
    const daily = conversationPrompt({ ...reading, id: 'devotion:today', context }, 'reading');
    assert.equal(daily.returnPath, '/community');
    assert.equal(invitationPath(daily.invitation), '/community?discuss=devotion%3Atoday');
  }
});

test('alternate starters reopen the same question after sign-in without carrying reading choices', () => {
  for (const value of [undefined, '', ['prayer'], 'unknown', '../profile']) assert.equal(starterId(value), 'reading');
  const questions = new Set();
  for (const { id } of starters) {
    const prompt = conversationPrompt(reading, id);
    questions.add(prompt.question);
    assert.equal(safeLoginDestination(prompt.returnPath), prompt.returnPath);
    if (id === 'reading') continue;
    const invite = new URL(invitationPath(prompt.invitation), 'https://example.invalid');
    assert.deepEqual([...invite.searchParams], [['starter', id]]);
    assert.equal(invite.pathname + invite.search, prompt.returnPath);
    const choice = starterId(invite.searchParams.get('starter'));
    assert.equal(conversationPrompt({ ...reading, passage: 'different' }, choice).draft, prompt.question);
  }
  assert.equal(questions.size, starters.length);
});

test('only an empty, writable chat draft can receive a starter', () => {
  const empty = { canPost: true, draft: '', input: '', sending: false };
  for (const { id } of starters) {
    const { draft } = conversationPrompt(reading, id);
    assert.equal(starterDraft(draft, empty), draft);
    for (const blocked of [{ canPost: false }, { draft: 'private' }, { input: 'unsaved' }, { draft: ' ' }, { sending: true }]) {
      assert.equal(starterDraft(draft, { ...empty, ...blocked }), null);
    }
  }
  assert.equal(starterDraft('x'.repeat(500), empty)?.length, 500);
  assert.equal(starterDraft('x'.repeat(501), empty), null);
  assert.equal(starterDraft(' ', empty), null);
});

test('challenge and quiz invitations contain only the public topic', () => {
  for (const [section, key, topics] of [['challenges', 'challenge', challenges], ['quizzes', 'quiz', quizzes]]) {
    const base = '/learn?section=' + section;
    for (const topic of topics) {
      const path = base + '&' + key + '=' + topic.slug;
      assert.equal(invitationPath(path + '&step=3&day=4&score=1&answer=private#results'), path);
    }
    assert.equal(invitationPath(base + '&' + key + '=private'), base);
  }
});

test('clipboard success and manual fallback expose the same public link and reject unrelated destinations', async () => {
  const writes = [];
  const write = async url => writes.push(url);
  const origin = 'https://example.invalid';
  for (const path of ['/admin', '/learn?section=library', '//example.org/community', 'https://example.org/community']) {
    assert.equal(await copyInvitation(path, origin, write), null);
  }
  assert.deepEqual(writes, []);
  const source = '/community?discuss=lesson%3Agospel&draft=private&account=private#message';
  const link = origin + '/community?discuss=lesson%3Agospel';
  assert.deepEqual(await copyInvitation(source, origin, write), { copied: true, manual: '' });
  assert.deepEqual(writes, [link]);
  const blocked = () => { throw new Error('Clipboard unavailable'); };
  assert.deepEqual(await copyInvitation(source, origin, blocked), { copied: false, manual: link });
});
