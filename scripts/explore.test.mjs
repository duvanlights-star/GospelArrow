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
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const { devotions } = await import(devotionsUrl);
const { weeks } = await loadModule('../lib/learn/weeks.ts');
const discoveryUrl = await moduleUrl('../lib/explore/discoveries.ts');
const { discoveries } = await import(discoveryUrl);
const { catalogue, exploreSelection } = await loadModule('../lib/explore/library.ts', {
  '@/lib/study/readings': readingsUrl, '@/lib/study/pairs': pairUrl,
  '@/lib/courses/curriculum': courseUrl, '@/lib/courses/paths': await moduleUrl('../lib/courses/paths.ts'),
  './discoveries': discoveryUrl, '@/lib/learn/devotions': devotionsUrl,
});
const { parts, traceWords, wordKey } = await loadModule('../lib/explore/words.ts');
const { compareSelection } = await import(readingsUrl);
const { studies } = await loadModule('../lib/explore/checks.ts');
const { checkPath, explorePath, memorisePath } = await loadModule('../lib/explore/links.ts', { '@/lib/study/pairs': pairUrl });
const { translatedPath } = await loadModule('../lib/courses/language.ts');
const { localeIds } = await loadModule('../lib/gospel/languages.ts');
const careUrl = await moduleUrl('../lib/explore/care.ts');
const { careNotes } = await import(careUrl);
const { memorySelection } = await loadModule('../lib/memory/selection.ts', {
  '@/lib/study/readings': readingsUrl, '@/lib/study/pairs': pairUrl, '@/lib/explore/care': careUrl,
});

test('all 141 picker keys open the complete, unchanged local WEB text and keep unique verse destinations', () => {
  assert.equal(catalogue.length, 141);
  assert.equal(catalogue.length, Object.keys(web).length);
  assert.equal(new Set(catalogue.map(item => item.key)).size, catalogue.length);
  const destinations = new Map();
  for (const item of catalogue) {
    assert.ok(!('verses' in item));
    assert.equal(item.key, passageKey(item.reference));
    const { invalid, reading, lesson, sections, theme } = exploreSelection(item.key);
    assert.equal(invalid, false);
    assert.equal(item.book, reading.book);
    assert.equal(item.reference, reading.reference);
    assert.equal(item.theme, theme);
    assert.equal(item.course, lesson?.course);
    if (lesson) assert.equal(theme, lesson.theme);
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

test('all 30 daily readings, 12 weekly guides and 12 course lessons have exactly 38 distinct guided texts', () => {
  const guided = catalogue.filter(item => item.theme);
  const daily = guided.filter(item => item.day).sort((a, b) => a.day - b.day);
  const lessons = guided.filter(item => item.course);
  assert.equal(guided.length, 38);
  assert.equal(daily.length, 30);
  assert.equal(lessons.length, 12);
  assert.equal(new Set(lessons.map(item => item.theme)).size, 3);
  assert.equal(daily.filter(item => item.course).length, 4);
  assert.deepEqual(daily.map(item => item.day), devotions.map((_, index) => index + 1));
  assert.deepEqual(daily.map(item => item.reference), devotions.map(item => item.passage));
  assert.deepEqual(guided.map(item => item.reference).sort(), Object.keys(discoveries).sort());
  assert.equal(weeks.length, 12);
  for (const week of weeks) {
    const reading = devotions.find(item => item.slug === week.devotion);
    assert.ok(reading, week.slug);
    assert.ok(studies[reading.passage] && discoveries[reading.passage], week.slug);
  }
});

test('114 sections cover every guided verse once and course readings retain their exact lessons and comparisons', () => {
  const seen = new Set();
  const volumes = [...courseIds.map(id => [id, courses[id].lessons]), ['daily', devotions.filter(day =>
    !courseIds.some(id => courses[id].lessons.some(item => item.passage === day.passage)))]];
  for (const [id, volume] of volumes) {
    for (const [index, lesson] of volume.entries()) {
      const { reading, sections, lesson: link, comparison, theme } = exploreSelection(passageKey(lesson.passage));
      if (id === 'daily') {
        assert.equal(theme, 'Daily reading');
        assert.equal(link, undefined);
      } else {
        assert.equal(link.href, '/courses/' + id + '/' + (index + 1));
        assert.equal(link.title, lesson.title);
        const right = pairs.find(pair => pair.left === lesson.passage).right;
        assert.equal(comparison.href, comparisonPath(lesson.passage, right));
        assert.ok(web[right]?.length);
      }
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

test('every passage retains its selected verse and every memory link returns to the same words', () => {
  for (const { key, reference } of catalogue) {
    const { reading } = exploreSelection(key);
    for (const [index, verse] of reading.verses.entries()) {
      const selected = passageKey(verse.reference);
      assert.equal(explorePath(reference, verse.reference), '/explore?passage=' + key + '&verse=' + selected);
      const first = exploreSelection(key, selected);
      assert.equal(first.invalid, false);
      assert.equal(first.initialIndex, index);
      assert.equal(memorisePath(reference, verse.reference), '/learn/memorise?verse=' + selected + '&passage=' + key);
      const memory = memorySelection(selected, key);
      assert.equal(memory.passage.reference, reference);
      assert.equal(memory.explore, explorePath(reference, verse.reference));
      // Links without a passage still resolve to the widest available context.
      assert.ok(memorySelection(selected).passage.verses.length >= reading.verses.length);
      const link = new URL(memory.explore, 'https://example.test');
      assert.deepEqual([...link.searchParams.keys()], ['passage', 'verse']);
      const back = exploreSelection(link.searchParams.get('passage'), link.searchParams.get('verse'));
      assert.equal(back.invalid, false);
      assert.equal(back.reading.verses[back.initialIndex].reference, verse.reference);
      assert.equal(back.reading.verses[back.initialIndex].text, verse.text);
    }
  }
});

test('a repeated, missing, mismatched or untrusted verse cannot change the passage or select another line', () => {
  const key = 'mark-10-35-45';
  const verse = 'mark-10-45';
  for (const invalid of ['', ['mark-10-45'], [verse, verse], 'mark-10-46', 'luke-10-35', '__proto__', '45', 'mark-10-45#other']) {
    const result = exploreSelection(key, invalid);
    assert.ok(result.invalid && result.invalidVerse && !result.invalidPassage);
    assert.equal(result.key, key);
    assert.equal(result.initialIndex, 0);
  }
  for (const invalid of [undefined, [key, key], 'unknown']) {
    const result = exploreSelection(invalid, verse);
    assert.ok(result.invalid && result.invalidVerse);
    assert.equal(result.initialIndex, 0);
  }
  assert.equal(checkPath('Mark 10:35–45'), '/explore?passage=mark-10-35-45#understanding');
  assert.equal(checkPath('Mark 10:35–45', 'Mark 10:45'), '/explore?passage=mark-10-35-45&verse=mark-10-45#understanding');
});

test('all 38 checks cite the matching WEB evidence and each course links to six language editions', () => {
  const anchors = {
    'Genesis 12:1–9': ['All the families', 'families throughout the earth'],
    'Genesis 15:1–6': ['offspring', 'descendants'],
    'Genesis 17:1–8': ['father of a multitude', 'father of many nations'],
    'Genesis 21:1–7': ['Everyone who hears', 'Everyone who hears'],
    'Mark 2:13–17': ['his disciples', 'disciples'],
    'Mark 10:35–45': ['ransom for many', 'life He gives'],
    'Luke 23:39–43': ['today you will be with me', 'together that day'],
    'Luke 24:36–49': ['wait in the city of Jerusalem', 'Wait in Jerusalem'],
    'Acts 2:32–41': ['all who are far off', 'people far away'],
    'Acts 16:11–15': ['come into my house', 'her home'],
    '1 Corinthians 12:14–22': ['are necessary', 'needs them'],
    '1 Peter 4:8–11': ['strength which God supplies', 'God supplies'],
    'John 1:35–42': ['Come and see', 'come along'],
    'Mark 10:46–52': ['What do you want me to do', 'what he wants'],
    'John 11:32–36': ['affection', 'affection'],
    'John 20:11–18': ['Mary.', 'name'],
    'John 21:15–19': ['Feed my sheep', 'lambs or sheep'],
    'Psalm 23:1–6': ['you are with me', 'shepherd is present'],
    'Psalm 13:1–6': ['loving kindness', 'loving kindness'],
    'Matthew 6:5–8': ['before you ask', 'already knows'],
    'Psalm 119:9–16': ['might not sin', 'sinning against God'],
    'Luke 10:38–42': ['heard his word', 'Listening'],
    'Mark 1:35–39': ['preach there also', 'preach there too'],
    'John 15:1–8': ['remains in the vine', 'connection to the vine'],
    'Ephesians 2:4–10': ['created in Christ Jesus for good works', 'life God prepares'],
    'Galatians 5:22–26': ['envying one another', 'envying one another'],
    'James 1:19–25': ['immediately forgets', 'immediately forgets'],
    'Proverbs 15:1–4': ['tree of life', 'tree of life'],
    'Luke 19:1–10': ['four times', 'Four times'],
    'Romans 12:14–18': ['as much as it is up to you', 'as far as it depends on you'],
    'Micah 6:6–8': ['act justly', 'love of mercy'],
    'Isaiah 58:6–10': ['bread to the hungry', 'Sharing bread'],
    'Luke 14:12–14': ['resources to repay', 'means to return'],
    'James 2:1–5': ['shown partiality', 'favour based on appearances'],
    'Acts 9:36–42': ['garments which Dorcas had made', 'Clothes Tabitha made'],
    '2 Corinthians 1:3–7': ['comfort those who are in any affliction', 'Comfort others'],
    'Matthew 28:16–20': ['I am with you always', 'remain with His followers'],
    'Revelation 21:1–5': ['wipe away every tear', 'Wipe the tears'],
  };
  assert.deepEqual(Object.keys(studies).sort(), Object.keys(anchors).sort());
  assert.deepEqual(Object.keys(studies).sort(), Object.keys(discoveries).sort());
  const seen = new Set();
  for (const [reference, study] of Object.entries(studies)) {
    const { reading, lesson } = exploreSelection(passageKey(reference));
    const evidence = reading.verses.find(line => line.number === String(study.evidence));
    assert.ok(evidence.text.includes(anchors[reference][0]), reference);
    assert.equal(study.choices.length, 3);
    assert.equal(new Set(study.choices).size, 3);
    assert.ok(study.choices[study.answer].includes(anchors[reference][1]), reference);
    assert.match(study.question, /\?$/);
    assert.ok(study.explanation.includes(String(study.evidence)));
    for (const text of [study.introduction, study.question, study.explanation]) {
      assert.ok(text.trim() && !seen.has(text));
      seen.add(text);
      assert.ok(!reading.verses.some(line => text.includes(line.text)));
    }
    if (!lesson) continue;
    const links = localeIds.map(lang => translatedPath(lang, lesson.course, lesson.number));
    assert.equal(new Set(links).size, 6);
    assert.equal(links[0], lesson.href);
    for (const [index, link] of links.entries()) {
      if (index) assert.equal(link, '/courses/language/' + localeIds[index] + '/' + lesson.course + '/' + lesson.number);
    }
  }
});

test('reading notes carry the same context from a sensitive verse into the whole passage', () => {
  for (const [verse, cue] of [['genesis-22-2', 'Isaac is spared'], ['2-samuel-11-15', 'David is held responsible'],
    ['acts-2-36', 'blaming Jewish people'], ['1-peter-4-8', 'covering up harm']]) {
    const memory = memorySelection(verse);
    assert.ok(careNotes[memory.passage.reference].includes(cue));
    assert.equal(memory.guidance, careNotes[memory.passage.reference]);
  }
});
