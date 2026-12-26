import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const source = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const web = JSON.parse(source);
const webUrl = 'data:text/javascript;base64,' + Buffer.from('export default ' + source).toString('base64');
const pairUrl = await moduleUrl('../lib/study/pairs.ts');
const { passageKey, comparisonPath, pairs } = await import(pairUrl);
const readingsUrl = await moduleUrl('../lib/study/readings.ts', {
  './pairs': pairUrl, '@/lib/learn/web-readings.json': webUrl,
});
const courseUrl = await moduleUrl('../lib/courses/curriculum.ts');
const { courses, courseIds } = await import(courseUrl);
const devotionsUrl = await moduleUrl('../lib/learn/devotions.ts');
const { devotions } = await import(devotionsUrl);
const careUrl = await moduleUrl('../lib/explore/care.ts');
const learnUrl = await moduleUrl('../lib/learn/readings.ts', { '@/lib/learn/web-readings.json': webUrl });
const pathsUrl = await moduleUrl('../lib/learning/paths.ts', {
  '@/lib/learn/devotions': devotionsUrl, '@/lib/explore/care': careUrl,
  '@/lib/learn/guidance': await moduleUrl('../lib/learn/guidance.ts'), '@/lib/learn/readings': learnUrl,
});
const { paths } = await import(pathsUrl);
const supportUrl = await moduleUrl('../lib/support/guides.ts', {
  '@/lib/learn/readings': learnUrl, '@/lib/study/pairs': pairUrl,
});
const { needs, supportGuide, supportPath } = await import(supportUrl);
const { serviceFor } = await loadModule('../lib/learning/service.ts');
const { weeks } = await loadModule('../lib/learn/weeks.ts');
const discoveryUrl = await moduleUrl('../lib/explore/discoveries.ts');
const { discoveries } = await import(discoveryUrl);
const { catalogue, exploreSelection, guidedMatches } = await loadModule('../lib/explore/library.ts', {
  '@/lib/study/readings': readingsUrl, '@/lib/study/pairs': pairUrl,
  '@/lib/courses/curriculum': courseUrl, '@/lib/courses/paths': await moduleUrl('../lib/courses/paths.ts'),
  './discoveries': discoveryUrl, '@/lib/learn/devotions': devotionsUrl,
  '@/lib/learning/paths': pathsUrl, '@/lib/support/guides': supportUrl,
});
const { parts, traceWords, wordKey } = await loadModule('../lib/explore/words.ts');
const { compareSelection } = await import(readingsUrl);
const { studies } = await loadModule('../lib/explore/checks.ts');
const { checkPath, explorePath, memorisePath } = await loadModule('../lib/explore/links.ts', { '@/lib/study/pairs': pairUrl });
const { translatedPath } = await loadModule('../lib/courses/language.ts');
const { localeIds } = await loadModule('../lib/gospel/languages.ts');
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

test('62 guided texts cover both sides of each course comparison, daily readings, weekly guides, path companions and support guides', () => {
  const guided = catalogue.filter(item => item.theme);
  const daily = guided.filter(item => item.day).sort((a, b) => a.day - b.day);
  const lessons = guided.filter(item => item.course);
  assert.equal(guided.length, 62);
  assert.equal(daily.length, 30);
  assert.equal(lessons.length, 12);
  assert.equal(new Set(lessons.map(item => item.theme)).size, 3);
  assert.equal(daily.filter(item => item.course).length, 4);
  assert.deepEqual(daily.map(item => item.day), devotions.map((_, index) => index + 1));
  assert.deepEqual(daily.map(item => item.reference), devotions.map(item => item.passage));
  assert.deepEqual(guided.map(item => item.reference).sort(), Object.keys(discoveries).sort());
  const companionRefs = paths.flatMap(path => path.sessions.map(session => session.companion));
  const supportRefs = needs.map(({ id }) => supportGuide({ need: id }).scripture.passage);
  assert.equal(companionRefs.length, 24);
  assert.equal(supportRefs.length, 6);
  assert.deepEqual(guided.filter(item => item.companion).map(item => item.reference).sort(), companionRefs.sort());
  assert.deepEqual(guided.filter(item => item.support).map(item => item.reference).sort(), supportRefs.sort());
  assert.deepEqual(new Set(guided.map(item => item.reference)), new Set([
    ...daily.map(item => item.reference), ...lessons.map(item => item.reference), ...companionRefs, ...supportRefs,
    ...pairs.map(pair => pair.right),
  ]));
  for (const { left, right } of pairs) {
    for (const reference of [left, right]) {
      const { reading, sections, theme } = exploreSelection(passageKey(reference));
      assert.equal(reading.reference, reference);
      assert.ok(sections && theme && studies[reference], reference);
    }
  }
  for (const { id } of needs) {
    const { scripture } = supportGuide({ need: id });
    const link = new URL(scripture.explore, 'https://example.test');
    const selected = exploreSelection(link.searchParams.get('passage'), link.searchParams.get('verse'));
    assert.equal(selected.invalid, false);
    assert.ok(selected.sections && studies[selected.reading.reference]);
    assert.equal(selected.reading.verses[selected.initialIndex].text, scripture.text);
  }
  assert.equal(weeks.length, 12);
  for (const week of weeks) {
    const reading = devotions.find(item => item.slug === week.devotion);
    assert.ok(reading, week.slug);
    assert.ok(studies[reading.passage] && discoveries[reading.passage], week.slug);
  }
});

test('184 sections cover every guided verse once and course readings retain their exact lessons and comparisons', () => {
  const seen = new Set();
  const additional = catalogue.filter(item => item.theme && !item.day && !item.course);
  assert.equal(additional.length, 24);
  assert.equal(Object.values(discoveries).flat().length, 184);
  const volumes = [
    ...courseIds.map(id => [id, courses[id].lessons]),
    ['daily', devotions.filter(day => !courseIds.some(id => courses[id].lessons.some(item => item.passage === day.passage)))],
    ['additional', additional.map(item => ({ passage: item.reference, support: item.support, companion: item.companion }))],
  ];
  for (const [id, volume] of volumes) {
    for (const [index, lesson] of volume.entries()) {
      const { reading, sections, lesson: link, comparison, theme } = exploreSelection(passageKey(lesson.passage));
      if (id === 'daily') {
        assert.equal(theme, 'Daily reading');
        assert.equal(link, undefined);
      } else if (id === 'additional') {
        assert.equal(theme, lesson.support ? 'Church support' : lesson.companion ? 'Learning path companion' : 'Guided reading');
        if (!lesson.support && !lesson.companion) {
          assert.ok(pairs.some(pair => pair.right === lesson.passage && pair.left === comparison?.title));
        }
        assert.equal(link, undefined);
      } else {
        assert.equal(link.href, '/courses/' + id + '/' + (index + 1));
        assert.equal(link.title, lesson.title);
        const right = pairs.find(pair => pair.left === lesson.passage).right;
        assert.equal(comparison.href, comparisonPath(lesson.passage, right));
        assert.ok(web[right]?.length);
      }
      assert.equal(sections.length, Math.min(3, reading.verses.length));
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

test('all 30 acts of service connect to their own reading and open a matching choice of private guides', () => {
  const cues = {
    'John 1:35–42': 'two people', 'Mark 2:13–17': 'table', 'Mark 10:46–52': 'Bartimaeus',
    'John 11:32–36': 'weeps', 'Luke 23:39–43': 'remembered', 'John 20:11–18': 'her name',
    'John 21:15–19': 'breakfast', 'Psalm 23:1–6': 'shepherd', 'Psalm 13:1–6': 'how long',
    'Matthew 6:5–8': 'closed door', 'Psalm 119:9–16': 'heart', 'Luke 10:38–42': 'Martha',
    'Mark 1:35–39': 'quiet place', 'John 15:1–8': 'remaining', 'Ephesians 2:4–10': 'grace',
    'Galatians 5:22–26': 'envy', 'James 1:19–25': 'listening', 'Proverbs 15:1–4': 'gentle answer',
    'Luke 19:1–10': 'Zacchaeus', 'Romans 12:14–18': 'limits', 'Micah 6:6–8': 'justice and humility',
    'Isaiah 58:6–10': 'bread', 'Luke 14:12–14': 'repay', 'James 2:1–5': 'visitors',
    '1 Corinthians 12:14–22': 'body', '1 Peter 4:8–11': 'gift', 'Acts 9:36–42': 'Tabitha',
    '2 Corinthians 1:3–7': 'comfort', 'Matthew 28:16–20': 'teach', 'Revelation 21:1–5': 'tears',
  };
  const titles = new Set();
  const practices = new Set();
  const used = new Set();
  for (const reading of devotions) {
    const step = serviceFor(reading.slug);
    assert.ok(step.practice.includes(cues[reading.passage]), reading.passage);
    assert.notEqual(step.practice, reading.action);
    assert.ok(step.ask && step.offer && step.title && step.need);
    titles.add(step.title);
    practices.add(step.practice);
    used.add(step.need);
    for (const role of ['seek', 'help']) {
      const link = new URL(supportPath(role, step.need), 'https://example.test');
      assert.equal(link.pathname, '/churches/support');
      assert.deepEqual(Object.fromEntries(link.searchParams), { role, need: step.need });
      assert.equal(supportGuide(Object.fromEntries(link.searchParams)).invalid, false);
    }
  }
  assert.equal(titles.size, 30);
  assert.equal(practices.size, 30);
  assert.deepEqual(used, new Set(needs.map(option => option.id)));
  assert.match(serviceFor('justice-in-small-decisions').practice, /those affected/);
  assert.match(serviceFor('a-future-with-god').practice, /quiet company/);
  assert.match(serviceFor('your-part-in-peace').practice, /safe distance/);
  for (const slug of ['constructor', '__proto__', 'unknown', '']) assert.equal(serviceFor(slug), null);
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

test('all 62 checks cite the matching WEB evidence and each course links to six language editions', () => {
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
    'Mark 1:16–20': ['hired servants', 'hired workers'],
    'Luke 24:1–12': ['Remember what he told you', 'told them in Galilee'],
    'Luke 22:54–62': ['deny me three times', 'three denials'],
    'Matthew 26:36–44': ['watch with me', 'keep watch'],
    'Luke 11:1–4': ['day by day', 'Day by day'],
    'Romans 8:26–27': ['Spirit himself makes intercession', 'The Spirit'],
    'Deuteronomy 6:4–9': ['door posts of your house', 'doorposts and gates'],
    'Luke 10:25–37': ['showed mercy', 'showed mercy'],
    'Galatians 5:16–25': ['gentleness, and self-control', 'Gentleness and self-control'],
    'Ruth 1:1–18': ['stopped urging her', 'stops urging Ruth'],
    'Titus 3:4–7': ['according to his mercy', 'mercy of God'],
    'Romans 5:1–5': ['God’s love has been poured', 'love of God'],
    'Exodus 3:1–12': ['Certainly I will be with you', 'God will be with him'],
    '2 Corinthians 4:16–18': ['renewed day by day', 'Day by day'],
    'Leviticus 19:15–18': ['judge your neighbor in righteousness', 'Judge fairly'],
    'James 2:14–18': ['things the body needs', 'things their body needs'],
    'Romans 12:1–15': ['members of one another', 'belong to one another'],
    '1 John 3:16–18': ['in deed and truth', 'Action and truth'],
    'Galatians 6:9–10': ['especially toward those', 'Everyone'],
    'Philippians 2:3–8': ['also to the things of others', 'interests of others'],
    'Genesis 9:8–17': ['rainbow in the cloud', 'rainbow'],
    '1 Corinthians 15:1–11': ['raised on the third day', 'He was raised'],
    'Romans 10:13–15': ['unless they are sent', 'first be sent'],
    'Romans 16:3–5': ['assembly that is in their house', 'home of Prisca and Aquila'],
  };
  assert.deepEqual(Object.keys(studies).sort(), Object.keys(anchors).sort());
  assert.deepEqual(Object.keys(studies).sort(), Object.keys(discoveries).sort());
  const positions = [0, 1, 2].map(n => Object.values(studies).filter(study => study.answer === n).length);
  assert.ok(Math.max(...positions) - Math.min(...positions) <= 1, 'Keep the right answer in varied positions');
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

test('every overlapping verse offers only guided texts that contain that exact verse', async () => {
  const { library } = await import(readingsUrl);
  const guided = library.filter(item => Object.hasOwn(studies, item.reference));
  let matches = 0;
  for (const reading of library.filter(item => !Object.hasOwn(studies, item.reference))) {
    const links = guidedMatches(reading);
    for (const [i, line] of reading.verses.entries()) {
      const expected = guided.filter(item => item.verses.some(row => row.reference === line.reference));
      assert.deepEqual(links[i], expected.map(item => item.reference), line.reference);
      if (links[i].length) matches++;
    }
  }
  assert.ok(matches >= 30);
  const john = exploreSelection('john-20-1-18', 'john-20-16');
  const links = guidedMatches(john.reading);
  assert.ok(links[john.initialIndex].includes('John 20:11–18'));
  assert.deepEqual(links[0], []);
});

test('reading notes carry the same context from a sensitive verse into the whole passage', () => {
  for (const [verse, cue] of [['micah-6-7', 'answer in verse 8'], ['genesis-22-2', 'Isaac is spared'], ['2-samuel-11-15', 'David is held responsible'],
    ['acts-2-36', 'blaming Jewish people'], ['1-peter-4-8', 'covering up harm'],
    ['genesis-39-12', 'Responsibility for coercion'], ['matthew-18-6', 'welcome in verse 5']]) {
    const memory = memorySelection(verse);
    assert.ok(careNotes[memory.passage.reference].includes(cue));
    assert.equal(memory.guidance, careNotes[memory.passage.reference]);
  }
});
