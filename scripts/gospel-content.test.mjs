import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { guides } = await loadModule('../lib/gospel/guides.ts');
const { languages, localeIds } = await loadModule('../lib/gospel/languages.ts');
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

// Each guide should lead to the same full local readings, in the same order.
const readings = [
  ['John 3:1–17', 16, 'eternal life'],
  ['Matthew 9:35–38', 36, 'moved with compassion'],
  ['Ephesians 2:4–10', 8, 'gift of God'],
  ['1 Corinthians 15:3–8', 4, 'raised on the third day'],
  ['Matthew 28:16–20', 17, 'some doubted'],
];

const books = {
  en: ['John', 'Matthew', 'Ephesians', '1 Corinthians', 'Matthew'],
  es: ['Juan', 'Mateo', 'Efesios', '1 Corintios', 'Mateo'],
  pt: ['João', 'Mateus', 'Efésios', '1 Coríntios', 'Mateus'],
  fr: ['Jean', 'Matthieu', 'Éphésiens', '1 Corinthiens', 'Matthieu'],
  sw: ['Yohana', 'Mathayo', 'Waefeso', '1 Wakorintho', 'Mathayo'],
  ar: ['يوحنا', 'متى', 'أفسس', 'كورنثوس الأولى', 'متى'],
};

test('all six language choices have complete, distinct, plain-text guides', () => {
  assert.deepEqual(Object.keys(guides).sort(), Object.keys(books).sort());
  assert.deepEqual(Object.keys(guides).sort(), [...localeIds].sort());
  const distinct = new Set();
  for (const [locale, guide] of Object.entries(guides)) {
    assert.equal(guide.sections.length, readings.length, locale);
    const prose = [
      guide.title, guide.intro, guide.prayerTitle, guide.prayer, guide.nextTitle, guide.next,
      ...guide.sections.flatMap(section => [section.title, section.body]),
    ];
    for (const text of prose) {
      assert.equal(typeof text, 'string', locale);
      assert.ok(text.trim() && text.trim() === text, locale);
      assert.ok(!distinct.has(text), text);
      distinct.add(text);
      // These strings also go to speech, plain-text download and print.
      assert.doesNotMatch(text, /[<>“”«»"\p{Bidi_Control}]|https?:\/\//u, locale);
    }
    if (locale === 'ar') {
      assert.equal(languages.ar.dir, 'rtl');
      for (const text of [...prose, ...guide.sections.map(item => item.reference)]) {
        assert.match(text, /\p{Script=Arabic}/u);
        assert.doesNotMatch(text, /[A-Za-z0-9\p{Bidi_Control}]/u);
      }
    }
  }
});

test('every passage opens in full and every translated label names the correct book, chapter and verses', () => {
  for (const [index, [key, verse, anchor]] of readings.entries()) {
    const [, chapter, first, last] = key.match(/ (\d+):(\d+)–(\d+)$/).map(Number);
    const lines = getPassage(key);
    assert.ok(lines?.every(line => line.text.trim()), key);
    assert.deepEqual(lines.map(line => Number(line.number)), Array.from({ length: last - first + 1 }, (_, i) => first + i), key);
    assert.ok(lines[verse - first].text.includes(anchor), key);
    for (const [locale, guide] of Object.entries(guides)) {
      const { passage, reference, body } = guide.sections[index];
      assert.equal(passage, key, locale);
      if (locale === 'en') assert.equal(reference, key);
      const book = books[locale][index];
      assert.ok(reference.startsWith(book + ' '), reference);
      const numbers = reference.slice(book.length).replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
      assert.deepEqual(numbers.match(/\d+/g).map(Number), [chapter, first, last], reference);
      assert.ok(!lines.some(line => body.includes(line.text)), reference);
    }
  }
});

test('each introduction identifies the retelling, each prayer is optional, and each guide offers a next step', () => {
  // Guard against accidental fallback to an English section or a missing invitation.
  const cues = {
    en: ['our own words', 'grace', 'third day', 'if you wish', 'baptism'],
    es: ['nuestras propias palabras', 'gracia', 'tercer día', 'Si quieres', 'bautismo'],
    pt: ['nossas próprias palavras', 'graça', 'terceiro dia', 'Se quiser', 'batismo'],
    fr: ['nos propres mots', 'grâce', 'troisième jour', 'Si vous le souhaitez', 'baptême'],
    sw: ['maneno yetu wenyewe', 'neema', 'Siku ya tatu', 'Ukipenda', 'ubatizo'],
    ar: ['بأسلوبنا الخاص', 'النعمة', 'اليوم الثالث', 'إن شئت', 'المعمودية'],
  };
  for (const [locale, guide] of Object.entries(guides)) {
    const fields = [guide.intro, guide.sections[2].body, guide.sections[3].body, guide.prayerTitle, guide.next];
    for (const [index, cue] of cues[locale].entries()) assert.ok(fields[index].includes(cue), locale + ' ' + cue);
  }
});
