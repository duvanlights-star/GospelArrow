import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { guides } = await loadModule('../lib/courses/translations.ts');
const { courses, courseIds } = await loadModule('../lib/courses/curriculum.ts');
const { localeIds } = await loadModule('../lib/gospel/languages.ts');
const webText = await readFile(new URL('../lib/learn/web-readings.json', import.meta.url), 'utf8');
const { getPassage } = await loadModule('../lib/learn/readings.ts', {
  '@/lib/learn/web-readings.json': 'data:text/javascript;base64,' + Buffer.from('export default ' + webText).toString('base64'),
});

const books = {
  en: ['Genesis', 'Mark', 'Luke', 'Acts', '1 Corinthians', '1 Peter'],
  es: ['Génesis', 'Marcos', 'Lucas', 'Hechos', '1 Corintios', '1 Pedro'],
  pt: ['Gênesis', 'Marcos', 'Lucas', 'Atos', '1 Coríntios', '1 Pedro'],
  fr: ['Genèse', 'Marc', 'Luc', 'Actes', '1 Corinthiens', '1 Pierre'],
  sw: ['Mwanzo', 'Marko', 'Luka', 'Matendo ya Mitume', '1 Wakorintho', '1 Petro'],
  ar: ['التكوين', 'مرقس', 'لوقا', 'أعمال الرسل', 'كورنثوس الأولى', 'بطرس الأولى'],
};

test('all five editions follow the original course order and point to complete local WEB readings', () => {
  assert.deepEqual(Object.keys(guides).sort(), localeIds.filter(id => id !== 'en').sort());
  for (const [locale, edition] of Object.entries(guides)) {
    assert.deepEqual(Object.keys(edition), courseIds);
    for (const id of courseIds) {
      assert.equal(edition[id].lessons.length, 4);
      assert.equal(edition[id].lessons.length, courses[id].lessons.length);
      for (const [index, lesson] of edition[id].lessons.entries()) {
        const { passage } = courses[id].lessons[index];
        const [, book, range, first, last] = passage.match(/^(.+) (\d+:(\d+)–(\d+))$/);
        const name = books[locale][books.en.indexOf(book)];
        const label = locale === 'ar' ? range.replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[digit]) : range;
        assert.equal(lesson.reference, name + ' ' + label);
        const lines = getPassage(passage);
        assert.ok(lines?.every(line => line.text.trim()), passage);
        assert.deepEqual(lines.map(line => Number(line.number)), Array.from({ length: last - first + 1 }, (_, i) => Number(first) + i));
      }
    }
  }
});

test('sixty guides have distinct original teaching, two questions, a practice and a prayer', () => {
  const seen = new Set();
  for (const [locale, edition] of Object.entries(guides)) {
    for (const id of courseIds) {
      const { title, lessons } = edition[id];
      assert.ok(title.trim() && title !== courses[id].title);
      for (const [index, lesson] of lessons.entries()) {
        assert.deepEqual(Object.keys(lesson).sort(), ['discuss', 'explore', 'observe', 'practice', 'prayer', 'reference', 'title']);
        for (const [field, text] of Object.entries(lesson)) {
          assert.ok(text.trim() && text.trim() === text, field);
          assert.doesNotMatch(text, /[<>"“”«»\p{Bidi_Control}]|https?:\/\//u);
          if (locale === 'ar') assert.doesNotMatch(text, /[a-z0-9]/i);
          if (field === 'reference') continue;
          assert.notEqual(text, courses[id].lessons[index][field]);
          assert.ok(!seen.has(text), text);
          seen.add(text);
        }
        const question = locale === 'ar' ? /؟$/ : /\?$/;
        assert.match(lesson.observe, question);
        assert.match(lesson.discuss, question);
        assert.match(lesson.prayer, /(?:Amén|Amém|Amen|Amina|آمين)\.$/);
        const sentences = lesson.explore.split(/\.(?:\s+|$)/u).filter(Boolean);
        assert.ok(sentences.length >= 2 && sentences.length <= 3, lesson.explore);
        const words = [lesson.observe, lesson.explore, lesson.discuss, lesson.practice, lesson.prayer].join(' ').split(/\s+/).length;
        assert.ok(words >= 65 && words <= 95, lesson.reference);
      }
    }
  }
});

test('each teaching stays with the subject of its own week, even when passages share a book', () => {
  const cues = {
    es: ['altares', 'estrellas', 'pacto', 'Sara', 'médico', 'liberar', 'paraíso', 'resurrección', 'Espíritu Santo', 'Lidia', 'cuerpo', 'gracia'],
    pt: ['altares', 'estrelas', 'aliança', 'Sara', 'médico', 'libertar', 'paraíso', 'ressurreição', 'Espírito Santo', 'Lídia', 'corpo', 'graça'],
    fr: ['autels', 'étoiles', 'alliance', 'Sara', 'médecin', 'libérer', 'paradis', 'résurrection', 'Esprit Saint', 'Lydie', 'corps', 'grâce'],
    sw: ['madhabahu', 'nyota', 'agano', 'Sara', 'daktari', 'kuwakomboa', 'peponi', 'ufufuo', 'Roho Mtakatifu', 'Lidia', 'mwili', 'neema'],
    ar: ['مذبحين', 'النجوم', 'عهد', 'سارة', 'الطبيب', 'لتحرير', 'الفردوس', 'قيامته', 'الروح القدس', 'ليديا', 'جسد', 'نعمته'],
  };
  for (const [locale, edition] of Object.entries(guides)) {
    const lessons = courseIds.flatMap(id => edition[id].lessons);
    assert.equal(lessons.length, 12);
    for (const [index, lesson] of lessons.entries()) assert.ok(lesson.explore.includes(cues[locale][index]), lesson.reference);
  }
});
