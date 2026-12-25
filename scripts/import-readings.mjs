// From https://ebible.org/Scriptures/eng-web_vpl.zip (WEB Classic, public domain).
// Regenerate with: tar -xOf eng-web_vpl.zip eng-web_vpl.txt | node scripts/import-readings.mjs
// Keep the publisher's wording and punctuation, including verse-initial lower case.
import { readFileSync, writeFileSync } from 'node:fs';
import { loadModule, moduleUrl } from './load-module.mjs';

const learn = await moduleUrl('../lib/learn/content.ts');
const { defaultLearnLessons, defaultLearnPeople } = await loadModule('../lib/learn/defaults.ts', { '@/lib/learn/content': learn });
const { devotions } = await loadModule('../lib/learn/devotions.ts');
const references = new Set([
  ...defaultLearnLessons().flatMap(lesson => lesson.scripture),
  ...defaultLearnPeople('figures').flatMap(person => person.scriptures),
  ...defaultLearnPeople('messengers').flatMap(person => person.scriptures),
  ...devotions.map(day => day.passage),
]);

const codes = {
  Genesis: 'GEN', Exodus: 'EXO', Leviticus: 'LEV', Deuteronomy: 'DEU', Ruth: 'RUT', '1 Samuel': '1SA',
  '2 Samuel': '2SA', Nehemiah: 'NEH', Esther: 'EST', Psalm: 'PSA', Proverbs: 'PRO',
  Isaiah: 'ISA', Daniel: 'DAN', Micah: 'MIC', Matthew: 'MAT', Mark: 'MAR', Luke: 'LUK',
  John: 'JOH', Acts: 'ACT', Romans: 'ROM', '1 Corinthians': '1CO', '2 Corinthians': '2CO',
  Galatians: 'GAL', Ephesians: 'EPH', Philippians: 'PHI', Colossians: 'COL', '2 Timothy': '2TI',
  Titus: 'TIT', Hebrews: 'HEB', James: 'JAM', '1 Peter': '1PE', '1 John': '1JO', Revelation: 'REV',
};
const chapters = new Map();
for (const line of readFileSync(0, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
  const match = /^([A-Z0-9]{3} \d+):(\d+) (.+)$/.exec(line);
  if (!match) continue;
  const [, key, verse, text] = match;
  if (!chapters.has(key)) chapters.set(key, new Map());
  chapters.get(key).set(Number(verse), text.trim());
}

function extract(reference) {
  const m = /^(.+) (\d+)(?::(\d+))?(?:[–-](\d+))?$/.exec(reference);
  if (!m || !codes[m[1]]) throw new Error('Unrecognised reading ' + reference);
  const [, book, first, verse, end] = m;
  const last = Number(verse ? first : end ?? first);
  const verses = [];
  for (let chapter = Number(first); chapter <= last; chapter++) {
    const source = chapters.get(codes[book] + ' ' + chapter);
    if (!source) throw new Error('Missing chapter for ' + reference);
    const stop = verse ? Number(end ?? verse) : Math.max(...source.keys());
    for (let n = Number(verse ?? 1); n <= stop; n++) {
      // The VPL archive appends the next stanza heading to the preceding verse.
      const raw = source.get(n);
      const text = book === 'Psalm' && chapter === 119 && n === 16 ? raw?.replace(/ GIMEL$/, '') : raw;
      if (!text || text.includes('\uFFFD')) throw new Error('Missing verse ' + n + ' in ' + reference);
      verses.push({ number: last === Number(first) ? String(n) : chapter + ':' + n, text });
    }
  }
  if (!verses.length) throw new Error('Empty passage ' + reference);
  return verses;
}

const readings = Object.fromEntries([...references].sort().map(ref => [ref, extract(ref)]));
const json = JSON.stringify(readings, null, 2) + '\n';
writeFileSync(new URL('../lib/learn/web-readings.json', import.meta.url), json);
console.log('Imported', references.size, 'passages from the World English Bible.');
