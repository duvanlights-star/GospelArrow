import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const { quizzes, challenges } = await loadModule('../lib/learn/practice.ts');
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const { readingPlans } = await import(devotionsUrl);
const { planHref, planReading } = await loadModule('../lib/learn/reading-schedule.ts', { '@/lib/learn/devotions': devotionsUrl });
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});
const plan = readingPlans.find(item => item.slug === 'follow-jesus');
const questions = quizzes.flatMap(quiz => quiz.questions);
const steps = challenges.flatMap(challenge => challenge.steps);
const topics = ['meeting-jesus', 'prayer-and-faith', 'loving-neighbours'];

// Independently pin each correct choice to words in its supporting WEB verse.
// The check follows the answer text even if someone reorders the choices.
const evidence = new Map([
  ['an-afternoon-with-jesus', [38, 'Where He is staying', 'where are you staying?']],
  ['a-seat-at-the-table', [17, 'A doctor', 'physician']],
  ['the-voice-by-the-road', [49, 'Call Bartimaeus over', 'Call him.']],
  ['a-prayer-from-the-cross', [42, 'To be remembered', 'remember me']],
  ['when-mary-hears-her-name', [15, 'The gardener', 'supposing him to be the gardener']],
  ['before-the-day-fills-up', [35, 'A deserted place', 'a deserted place']],
  ['a-closed-door', [8, 'Before they ask', 'before you ask him']],
  ['a-long-wait', [5, 'God’s loving kindness', 'I trust in your loving kindness']],
  ['close-to-the-vine', [1, 'His Father', 'my Father is the farmer']],
  ['a-gift-before-the-work', [8, 'A gift from God', 'the gift of God']],
  ['after-the-mirror', [19, 'Listen', 'swift to hear']],
  ['the-best-seat', [2, 'A visitor wearing a gold ring', 'a man with a gold ring']],
  ['justice-in-small-decisions', [8, 'Humbly', 'walk humbly with your God']],
  ['the-clothes-tabitha-made', [39, 'Clothes Tabitha made', 'tunics and other garments which Dorcas had made']],
  ['a-body-with-many-parts', [22, 'Necessary to the body', 'those members of the body which seem to be weaker are necessary']],
]);

test('three paired topics each have five questions and five distinct practices', () => {
  assert.deepEqual(quizzes.map(item => item.slug), topics);
  assert.deepEqual(challenges.map(item => item.slug), topics);
  for (const item of [...quizzes, ...challenges]) {
    assert.ok(item.title.trim() && item.description.trim(), item.slug);
    assert.equal((item.questions ?? item.steps).length, 5, item.slug);
  }
  assert.equal(new Set(questions.map(item => item.question)).size, 15);
  assert.equal(new Set(steps.map(item => item.title)).size, 15);
  assert.equal(new Set(steps.map(item => item.practice)).size, 15);
});

test('every activity opens its own permanent plan day with the entire selected passage embedded', () => {
  const all = [...questions, ...steps];
  assert.deepEqual(all.map(item => item.devotion).sort(), plan.days.map(day => day.slug).sort());
  for (const item of all) {
    const number = 1 + plan.days.findIndex(day => day.slug === item.devotion);
    const { pathname, query } = planHref(plan, number);
    assert.equal(pathname, '/learn');
    assert.equal(query.section, 'plans');
    assert.equal(query.plan, 'follow-jesus');
    const reading = planReading(query.plan, String(query.day));
    assert.equal(reading?.devotion.slug, item.devotion);
    const { passage } = reading.devotion;
    const [, first, last] = passage.match(/:(\d+)–(\d+)$/);
    const verses = getPassage(passage);
    const expected = Array.from({ length: Number(last) - Number(first) + 1 }, (_, index) => String(Number(first) + index));
    assert.deepEqual(verses?.map(line => line.number), expected, passage);
    assert.ok(verses.every(line => line.text.trim()), passage);
  }
});

test('each question has three distinct options, one verified answer and a verse to revisit', () => {
  assert.deepEqual(questions.map(item => item.devotion).sort(), [...evidence.keys()].sort());
  for (const { devotion, question, choices, answer, explanation } of questions) {
    assert.match(question, /^[^?\r\n]+\?$/, devotion);
    assert.equal(choices.length, 3, devotion);
    assert.ok(choices.every(choice => choice.trim()), devotion);
    assert.equal(new Set(choices.map(choice => choice.trim().toLowerCase())).size, 3, devotion);
    assert.ok([0, 1, 2].includes(answer), devotion);
    const [number, correct, phrase] = evidence.get(devotion);
    const { passage } = plan.days.find(day => day.slug === devotion);
    const verse = getPassage(passage).find(line => line.number === String(number));
    assert.ok(verse?.text.includes(phrase), passage);
    assert.equal(choices[answer], correct, devotion);
    assert.match(explanation, new RegExp(`verses? ${number}\\b`, 'i'), devotion);
  }
});

test('each answer position occurs five times and every quiz uses all three positions', () => {
  for (const quiz of quizzes) {
    const positions = quiz.questions.map(item => item.answer);
    assert.equal(new Set(positions).size, 3, quiz.slug);
    assert.ok(positions.every((value, i) => value !== positions[i - 1]), quiz.slug);
  }
  for (const index of [0, 1, 2]) {
    assert.equal(questions.filter(item => item.answer === index).length, 5);
  }
});

test('practices stand alone without asking for an account, public post or personal information', () => {
  for (const { devotion, title, practice } of steps) {
    const reading = plan.days.find(day => day.slug === devotion);
    assert.ok(title.trim() && practice.trim(), devotion);
    assert.notEqual(practice, reading.action, devotion);
    assert.doesNotMatch(practice, /https?:|\b(post|upload|publish|register|submit|email|address|phone number|full name|sign in)\b/i, devotion);
  }
});
