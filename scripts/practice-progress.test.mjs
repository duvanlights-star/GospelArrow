import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const { quizzes, challenges } = await loadModule('../lib/learn/practice.ts');
const { challengePath, pathProgress, selectedStep, startAttempt, advanceQuiz, quizScore, quizId } =
  await loadModule('../lib/learn/practice-progress.ts');
const library = await moduleUrl('../lib/learn/library.ts');
const { changeGuestLibrary, loadGuestLibrary, emptyLibrary, normalizeLibrary, updateReading } = await import(library);
const { changeAccountLibrary, readAccountLibrary, initialVersion } =
  await loadModule('../lib/learn/account-library.ts', { '@/lib/learn/library': library });

for (const { title, questions } of quizzes) {
  test(title + ' scores every combination, locks checked answers and restarts cleanly', () => {
    const total = questions.length;
    const move = (state, type, choice) => advanceQuiz(state, { type, choice }, total);
    for (let pattern = 0; pattern < 3 ** total; pattern++) {
      let state = startAttempt;
      let expected = 0;
      for (let i = 0; i < total; i++) {
        const choice = Math.floor(pattern / (3 ** i)) % 3;
        assert.equal(state.index, i);
        assert.equal(state.choice, null);
        assert.equal(move(state, 'check'), state);
        assert.equal(move(state, 'next'), state);
        assert.equal(move(state, 'choose', 3), state);
        state = move(move(state, 'choose', 0), 'choose', choice);
        assert.equal(move(state, 'next'), state);
        state = move(state, 'check');
        assert.equal(state.answers.length, i + 1);
        assert.equal(state.answers[i], choice);
        assert.equal(move(state, 'check'), state);
        assert.equal(move(state, 'choose', (choice + 1) % 3), state);
        if (choice === questions[i].answer) expected++;
        state = move(state, 'next');
      }
      assert.equal(state.index, total);
      assert.equal(move(state, 'next'), state);
      assert.equal(quizScore(state.answers, questions), expected);
      assert.deepEqual(move(state, 'restart'), { index: 0, choice: null, answers: [] });
    }
  });
}

test('challenge links accept only a single in-range step', () => {
  assert.equal(selectedStep(undefined, 5), 1);
  assert.equal(selectedStep('5', 5), 5);
  for (const bad of [null, [], ['1'], ['1','2'], '1x', '2.5', '01', '-1', '+2', '6', ' ', '0']) {
    assert.equal(selectedStep(bad, 5), null);
  }
});

const complete = (id, enabled = true) => ({ kind: 'completed', id, enabled });
test('each challenge resumes at the first gap for every possible set of completions', () => {
  for (const challenge of challenges) {
    const path = challengePath(challenge);
    for (let pattern = 0; pattern < 2 ** path.ids.length; pattern++) {
      const completed = path.ids.filter((_, n) => pattern & (1 << n));
      const extra = ['lesson:gospel', 'quiz:' + path.slug, 'step:other:1', ...completed, ...completed];
      const result = pathProgress(path, extra);
      assert.equal(result.count, completed.length);
      assert.equal(result.finished, completed.length === path.ids.length);
      if (result.finished) assert.equal(result.next, 0);
      else {
        assert.ok(result.next > 0 && result.next <= path.ids.length);
        assert.ok(!completed.includes(path.ids[result.next - 1]));
        assert.ok(path.ids.slice(0, result.next - 1).every(id => completed.includes(id)));
      }
    }
  }
});

test('guest progress survives reload, undo and reset independently of saved readings', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const path = challengePath(challenges[0]);
  const quiz = quizId(path.slug);
  const items = [quiz, ...path.ids];
  const saved = ['lesson:gospel'];
  changeGuestLibrary(storage, { kind: 'saved', id: saved[0], enabled: true });
  for (const id of items) changeGuestLibrary(storage, complete(id));
  assert.deepEqual(loadGuestLibrary(storage), { ...emptyLibrary, saved, completed: [...items].reverse() });
  changeGuestLibrary(storage, complete(path.ids[2], false));
  assert.equal(pathProgress(path, loadGuestLibrary(storage).completed).next, 3);
  assert.throws(() => updateReading(emptyLibrary, { kind: 'saved', id: quiz, enabled: true }));
  assert.deepEqual(normalizeLibrary({ saved: [...saved, quiz], completed: [quiz, quiz, 'step:x:0', 'score:3', 'answer:2', null], answers: [1], score: 3 }),
    { ...emptyLibrary, saved, completed: [quiz] });
  changeGuestLibrary(storage, { kind: 'reset' });
  assert.equal(values.size, 0);
});

test('account adapter sends only completion IDs and preserves earlier reading progress', async () => {
  let stored;
  const query = {
    from(table) { assert.equal(table, 'reading_library'); return this; },
    select() { return this; }, maybeSingle() { return this; },
    eq(key, value) { assert.equal(stored[key], value); return this; },
    insert(fields) { stored = fields; return this; },
    update(fields) {
      this.patch = fields;
      return this;
    },
    retry() {
      if (this.patch) Object.assign(stored, this.patch);
      this.patch = null;
      return { data: stored, error: null };
    },
  };
  const ids = ['lesson:gospel', quizId(quizzes[0].slug), challengePath(challenges[1]).ids[3]];
  let version = initialVersion;
  for (const id of ids) version = await changeAccountLibrary(query, 'reader', version, complete(id));
  assert.deepEqual(stored, { user_id: 'reader', revision: 3, completed: [...ids].reverse(), saved: [], focus: 'explore', large_text: false });
  assert.deepEqual(await readAccountLibrary(query, 'reader'), version);
  const removed = await changeAccountLibrary(query, 'reader', version, complete(ids[1], false));
  assert.deepEqual(removed.state.completed, [ids[2], ids[0]]);
});
