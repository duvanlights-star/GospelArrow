import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { passages, sessionIds, sessions } = await loadModule('../lib/discipleship/sessions.ts');
const { localeIds } = await loadModule('../lib/gospel/languages.ts');
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

const readings = {
  follow: ['John 1:35–42', 41, 'his own brother, Simon'],
  pray: ['Luke 11:1–4', 3, 'our daily bread'],
  serve: ['Luke 10:25–37', 35, 'gave them to the host'],
  witness: ['1 Peter 3:15–16', 15, 'with humility and fear'],
};

const books = {
  en: ['John', 'Luke', 'Luke', '1 Peter'],
  es: ['Juan', 'Lucas', 'Lucas', '1 Pedro'],
  pt: ['João', 'Lucas', 'Lucas', '1 Pedro'],
  fr: ['Jean', 'Luc', 'Luc', '1 Pierre'],
  sw: ['Yohana', 'Luka', 'Luka', '1 Petro'],
  ar: ['يوحنا', 'لوقا', 'لوقا', 'بطرس الأولى'],
};

test('all six languages have four ordered, complete sessions suitable for reading aloud or printing', () => {
  assert.deepEqual(sessionIds, Object.keys(readings));
  assert.deepEqual(Object.keys(passages), sessionIds);
  assert.deepEqual(Object.keys(sessions).sort(), Object.keys(books).sort());
  assert.deepEqual(Object.keys(sessions).sort(), [...localeIds].sort());
  const prose = new Set();
  for (const [locale, course] of Object.entries(sessions)) {
    assert.deepEqual(Object.keys(course), sessionIds);
    for (const study of Object.values(course)) {
      assert.deepEqual(Object.keys(study).sort(), ['practice', 'prayer', 'question', 'reference', 'summary', 'title']);
      for (const [field, text] of Object.entries(study)) {
        assert.equal(typeof text, 'string', field);
        assert.ok(text.trim() && text.trim() === text, field);
        assert.doesNotMatch(text, /[<>"“”«»\p{Bidi_Control}]|https?:\/\//u, field);
        if (locale === 'ar') {
          assert.match(text, /\p{Script=Arabic}/u);
          assert.doesNotMatch(text, /[A-Za-z0-9]/, field);
        }
        // Spanish and Portuguese share several book names and verse labels.
        if (field === 'reference') continue;
        assert.ok(!prose.has(text), text);
        prose.add(text);
      }
      const sentences = study.summary.split(/\.(?:\s+|$)/u).filter(Boolean);
      assert.ok(sentences.length >= 3 && sentences.length <= 5, study.summary);
      assert.match(study.question, locale === 'ar' ? /؟$/ : /\?$/);
      assert.match(study.prayer, /(?:Amen|Amén|Amém|Amina|آمين)\.$/u);
    }
  }
});

test('each session opens its full numbered WEB reading and displays the same localised range', () => {
  for (const [index, id] of sessionIds.entries()) {
    const [key, verse, detail] = readings[id];
    assert.equal(passages[id], key);
    const [chapter, first, last] = key.match(/ (\d+):(\d+)–(\d+)$/).slice(1).map(Number);
    const lines = getPassage(passages[id]);
    assert.ok(lines?.every(line => line.text.trim()), key);
    assert.deepEqual(lines.map(line => Number(line.number)), Array.from({ length: last - first + 1 }, (_, i) => first + i), key);
    assert.ok(lines[verse - first].text.includes(detail), key);
    for (const [locale, course] of Object.entries(sessions)) {
      const { reference, summary } = course[id];
      if (locale === 'en') assert.equal(reference, key);
      const book = books[locale][index];
      assert.ok(reference.startsWith(book + ' '), reference);
      const numbers = reference.slice(book.length).replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
      assert.deepEqual(numbers.match(/\d+/g).map(Number), [chapter, first, last], reference);
      assert.ok(!lines.some(line => summary.includes(line.text)), reference);
    }
  }
});

test('each retelling keeps the details behind the discussion and a voluntary response', () => {
  // Follow Andrew, pray for bread, notice the Samaritan, answer with humility.
  // The final two cues protect the other person's choice in service and witness.
  const cues = {
    en: ['Andrew', 'bread', 'Samaritan', 'humility', 'respect their answer', 'Let them decide'],
    es: ['Andrés', 'pan', 'samaritano', 'humildad', 'respeta su respuesta', 'decida si quiere'],
    pt: ['André', 'pão', 'samaritano', 'humildade', 'respeite a resposta', 'pessoa decidir'],
    fr: ['André', 'pain', 'Samaritain', 'humilité', 'respectez sa réponse', 'personne décider'],
    sw: ['Andrea', 'mkate', 'Msamaria', 'unyenyekevu', 'uheshimu jibu', 'aamue kama'],
    ar: ['أندراوس', 'خبز', 'سامري', 'بتواضع', 'واحترم إجابته', 'حرية أن يقرّر'],
  };
  for (const [locale, course] of Object.entries(sessions)) {
    const fields = [...sessionIds.map(id => course[id].summary), course.serve.practice, course.witness.practice];
    for (const [index, cue] of cues[locale].entries()) assert.ok(fields[index].includes(cue), locale + ' ' + cue);
  }
});
