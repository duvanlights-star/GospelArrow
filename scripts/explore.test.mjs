import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const source = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const web = JSON.parse(source);
const pairUrl = await moduleUrl('../lib/study/pairs.ts');
const { passageKey, comparisonPath, pairs } = await import(pairUrl);
const readingsUrl = await moduleUrl('../lib/study/readings.ts', {
  './pairs': pairUrl,
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + source).toString('base64'),
});
const courseUrl = await moduleUrl('../lib/courses/curriculum.ts');
const { courses, courseIds } = await import(courseUrl);
const discoveryUrl = await moduleUrl('../lib/explore/discoveries.ts');
const { discoveries } = await import(discoveryUrl);
const { catalogue, exploreSelection } = await loadModule('../lib/explore/library.ts', {
  '@/lib/study/readings': readingsUrl, '@/lib/study/pairs': pairUrl,
  '@/lib/courses/curriculum': courseUrl, '@/lib/courses/paths': await moduleUrl('../lib/courses/paths.ts'),
  './discoveries': discoveryUrl,
});
const { parts, traceWords, wordKey } = await loadModule('../lib/explore/words.ts');
const { compareSelection } = await import(readingsUrl);

test('all 141 picker keys open the complete, unchanged local WEB text and keep unique verse destinations', () => {
  assert.equal(catalogue.length, 141);
  assert.equal(catalogue.length, Object.keys(web).length);
  assert.equal(new Set(catalogue.map(item => item.key)).size, catalogue.length);
  const destinations = new Map();
  for (const item of catalogue) {
    assert.ok(!('verses' in item));
    assert.equal(item.key, passageKey(item.reference));
    const { invalid, reading, lesson, sections } = exploreSelection(item.key);
    assert.equal(invalid, false);
    assert.equal(item.book, reading.book);
    assert.equal(item.reference, reading.reference);
    assert.equal(item.theme, lesson?.theme);
    assert.equal(Boolean(sections), Boolean(item.theme));
    assert.deepEqual(reading.verses.map(({ number, text }) => ({ number, text })), web[item.reference]);
    for (const verse of reading.verses) {
      const key = passageKey(verse.reference);
      if (destinations.has(key)) assert.equal(destinations.get(key), verse.reference);
      destinations.set(key, verse.reference);
    }
  }
  assert.equal(destinations.get('mark-10-45'), 'Mark 10:45');
  assert.equal(destinations.get('2-samuel-12-1'), '2 Samuel 12:1');
  assert.equal(destinations.get('psalm-51-1'), 'Psalm 51:1');
  assert.ok(destinations.size > 1000);
});

test('unknown, duplicated and malformed keys show a safe fallback, while the initial visit is valid', () => {
  assert.equal(exploreSelection().invalid, false);
  for (const key of ['', 'mark-10-45', 'Mark 10:35–45', '__proto__', ['mark-10-35-45'], ['a', 'b'], 'http://example.test/']) {
    const selected = exploreSelection(key);
    assert.equal(selected.invalid, true);
    assert.equal(selected.key, 'mark-10-35-45');
    assert.equal(selected.reading.reference, 'Mark 10:35–45');
  }
});

test('guided companions link back to a course and every reading can be the first side of a comparison', () => {
  for (const { key } of catalogue) {
    const { comparison, relatedLesson } = exploreSelection(key);
    if (comparison) {
      assert.ok(relatedLesson?.href.startsWith('/courses/'));
      assert.ok(web[comparison.title]);
    }
    const right = comparison ? passageKey(comparison.title) : 'mark-10-35-45';
    const pair = compareSelection({ left: key, right });
    assert.equal(pair.invalid, false);
    assert.equal(passageKey(pair.left.reference), key);
    assert.equal(passageKey(pair.right.reference), right);
  }
});

test('36 guided sections cover every course verse once and connect to their exact lessons and companion texts', () => {
  const seen = new Set();
  assert.equal(Object.keys(discoveries).length, 12);
  assert.equal(catalogue.filter(item => item.theme).length, 12);
  assert.equal(new Set(catalogue.filter(item => item.theme).map(item => item.theme)).size, 3);
  for (const id of courseIds) {
    for (const [index, lesson] of courses[id].lessons.entries()) {
      const { reading, sections, lesson: link, comparison } = exploreSelection(passageKey(lesson.passage));
      assert.equal(link.href, '/courses/' + id + '/' + (index + 1));
      assert.equal(link.title, lesson.title);
      const right = pairs.find(pair => pair.left === lesson.passage).right;
      assert.equal(comparison.href, comparisonPath(lesson.passage, right));
      assert.ok(web[right]?.length);
      assert.equal(sections.length, 3);
      const covered = [];
      for (const section of sections) {
        assert.ok(section.last >= section.first);
        for (let n = section.first; n <= section.last; n++) covered.push(n);
        assert.match(section.question, /\?$/);
        for (const field of ['title', 'question', 'insight', 'action']) {
          const text = section[field];
          assert.ok(text.trim() && !seen.has(text), text);
          assert.ok(!Object.values(lesson).includes(text));
          assert.doesNotMatch(text, /https?:|[<>]|“|”|"(?:.*?)"/u);
          seen.add(text);
          for (const [, number] of text.matchAll(/\bverse (\d+)/gi)) {
            assert.ok(reading.verses.some(verse => verse.number === number), text);
          }
        }
      }
      assert.deepEqual(covered, reading.verses.map(v => Number(v.number)), lesson.passage);
    }
  }
});

test('the observation tool works on every line, including short, overlapping and multi-chapter selections', () => {
  for (const item of catalogue) {
    const { reading } = exploreSelection(item.key);
    const { rows, words } = traceWords(reading.verses);
    for (const [index, verse] of reading.verses.entries()) {
      const tokens = parts(verse.text);
      assert.equal(tokens.join(''), verse.text);
      assert.ok(rows[index].length, verse.reference);
      const keys = new Set(tokens.filter((_, n) => n % 2).map(wordKey));
      assert.deepEqual(new Set(rows[index].map(word => word.key)), keys);
      for (const key of keys) assert.ok(words.get(key).lines.includes(index));
    }
  }
  const { words } = traceWords(exploreSelection('mark-10-35-45').reading.verses);
  assert.deepEqual(words.get('cup').lines, [3, 4]);
  assert.deepEqual(words.get('glory').lines, [2]);
  assert.deepEqual(words.get('serve').lines, [10]);
  assert.deepEqual(words.get('servant').lines, [8]);
});

test('word counts distinguish repeated uses from distinct lines and preserve apostrophes and hyphens', () => {
  const { words, rows } = traceWords([{ text: 'Love, love! God’s well-being.' }, { text: "Loves love. God's." }]);
  assert.equal(words.get('love').count, 3);
  assert.deepEqual(words.get('love').lines, [0, 1]);
  assert.equal(rows[0].filter(word => word.key === 'love').length, 1);
  assert.equal(words.get("god's").count, 2);
  assert.ok(words.has('well-being') && !words.has('well'));
});
