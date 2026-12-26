import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { moduleUrl, loadModule } from "./load-module.mjs";

const translations = await moduleUrl("../lib/courses/translations.ts");
const curriculum = await moduleUrl("../lib/courses/curriculum.ts");
const language = await moduleUrl("../lib/courses/language.ts");
const seo = await moduleUrl("../lib/seo.ts");
const webText = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const { courseIds, courses } = await import(curriculum);
const { guides } = await import(translations);
const { courseWords, translatedPath, cataloguePath, selectedNumber } = await import(language);
const { courseAlternates, translatedLocales } = await loadModule("../lib/courses/alternates.ts", {
  "@/lib/seo": seo, "./language": language, "@/lib/gospel/languages": await moduleUrl("../lib/gospel/languages.ts"),
});
const publication = await moduleUrl("../lib/courses/publication.ts", {
  "@/lib/seo": seo, "./curriculum": curriculum, "./paths": await moduleUrl("../lib/courses/paths.ts"),
  "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + webText).toString("base64"),
  }),
});
const localized = await moduleUrl("../lib/courses/localized.ts", {
  "@/lib/seo": seo, "@/lib/discipleship/labels": await moduleUrl("../lib/discipleship/labels.ts"),
  "@/lib/discipleship/scripture": await moduleUrl("../lib/discipleship/scripture.ts"),
  "./curriculum": curriculum, "./publication": publication, "./language": language, "./translations": translations,
});
const { localLesson, translatedPack } = await import(localized);

test("all 62 guided passages have five additional guides with distinct questions, reflections and a local edition link", async () => {
  const { studyLanguages } = await loadModule("../lib/explore/languages.ts", {
    "@/lib/courses/localized": localized,
    "@/lib/discipleship/labels": await moduleUrl("../lib/discipleship/labels.ts"),
    "@/lib/discipleship/scripture": await moduleUrl("../lib/discipleship/scripture.ts"),
    "@/lib/gospel/languages": await moduleUrl("../lib/gospel/languages.ts"),
    "./prompts": await moduleUrl("../lib/explore/prompts.ts"),
  });
  const { studies } = await loadModule("../lib/explore/checks.ts");
  const { careNotes } = await loadModule("../lib/explore/care.ts");
  const questions = new Set();
  const reflections = new Set();
  const volumeCodes = { Philippians: "PHP", Genesis: "GEN", "1 Corinthians": "1CO", Romans: "ROM" };
  for (const passage of Object.keys(studies)) {
    const course = courseIds.find(id => courses[id].lessons.some(item => item.passage === passage));
    const lesson = course && { course, number: 1 + courses[course].lessons.findIndex(item => item.passage === passage) };
    const items = studyLanguages(passage, lesson);
    assert.deepEqual(items.map(item => item.locale), translatedLocales);
    const range = passage.split(" ").at(-1).replace(":", ".").replace("–","-");
    for (const item of items) {
      const { locale, question, reflection, heading, edition, note } = item;
      assert.equal(item.dir, locale === "ar" ? "rtl" : "ltr");
      assert.ok(heading && question.length > 10 && reflection.length > 10 && question !== reflection);
      assert.ok(edition.url.startsWith("https://www.bible.com/" + locale + "/bible/"));
      assert.ok(edition.url.endsWith("." + range + "." + edition.code), passage);
      const bookCode = volumeCodes[passage.split(" ").slice(0, -1).join(" ")];
      if (bookCode) assert.ok(edition.url.includes("/" + bookCode + "." + range + "."), passage);
      assert.equal(Boolean(note), Boolean(careNotes[passage]));
      assert.ok(!note || note !== careNotes[passage]);
      if (locale === "ar") {
        assert.match(question, /[ء-ي]/u);
        assert.match(reflection, /[ء-ي]/u);
        assert.match(item.reference, /[٠-٩]+:[٠-٩]+–[٠-٩]+$/);
      }
      if (!course) {
        const punctuation = locale === "ar" ? /؟$/u : /\?$/u;
        assert.match(question, punctuation);
        assert.match(reflection, punctuation);
      }
      questions.add(question);
      reflections.add(reflection);
    }
  }
  assert.equal(questions.size, 62 * 5);
  assert.equal(reflections.size, 62 * 5);
});

test("language switches accept only the selected lesson's own verse fragments", () => {
  const web = JSON.parse(webText);
  for (const course of courseIds) for (const lesson of courses[course].lessons) {
    const numbers = web[lesson.passage].map(verse => verse.number);
    for (const number of numbers) assert.equal(selectedNumber("#verse-" + number, numbers), number);
    for (const value of ["", "#verse-0", "#verse-999", "#verse-01", "#private", "#top",
      "#verse-" + numbers[0] + "?name=private", "#verse-" + numbers[0] + "#extra"]) {
      assert.equal(selectedNumber(value, numbers), "");
    }
  }
});

test("local pastoral notes in both church lessons agree across reading, narration and download", () => {
  const cues = {
    es: [["perdón", "pueblo judío"], ["ocultar", "pida ayuda"]],
    pt: [["perdão", "povo judeu"], ["encobrir", "peça ajuda"]],
    fr: [["pardon", "peuple juif"], ["dissimuler", "demander de l’aide"]],
    sw: [["msamaha", "Wayahudi"], ["kuficha", "kuomba msaada"]],
    ar: [["المغفرة", "اليهود"], ["الأذى", "طلب المساعدة"]],
  };
  for (const locale of translatedLocales) {
    const pack = translatedPack(locale, "church");
    for (const [index, number] of [1, 4].entries()) {
      const { note, narration, edition } = localLesson(locale, "church", number);
      assert.ok(note && note.heading.includes("GospelArrow"));
      for (const phrase of cues[locale][index]) assert.ok(note.text.includes(phrase), phrase);
      assert.deepEqual(narration.slice(2, 4), [note.heading, note.text]);
      assert.ok(pack.includes([note.heading, note.text, edition.url].join("\r\n\r\n")));
      assert.equal(pack.split(note.text).length, 2);
    }
  }
});

test("each course catalogue and lesson has six reciprocal language links with existing English URLs", () => {
  const locales = ["en", ...translatedLocales];
  assert.deepEqual(translatedLocales, ["es", "pt", "fr", "sw", "ar"]);
  for (const locale of locales) {
    const catalogue = courseAlternates();
    assert.equal(new URL(catalogue[locale]).pathname, cataloguePath(locale));
    assert.equal(catalogue["x-default"], catalogue.en);
    for (const course of courseIds) for (const lesson of [1, 2, 3, 4]) {
      const links = courseAlternates({ course, lesson });
      assert.equal(Object.keys(links).length, 7);
      assert.equal(links["x-default"], links.en);
      assert.equal(new URL(links.en).pathname, "/courses/" + course + "/" + lesson);
      assert.equal(new URL(links[locale]).pathname, translatedPath(locale, course, lesson));
    }
  }
});

const references = ["GEN.12.1-9", "GEN.15.1-6", "GEN.17.1-8", "GEN.21.1-7", "MRK.2.13-17", "MRK.10.35-45",
  "LUK.23.39-43", "LUK.24.36-49", "ACT.2.32-41", "ACT.16.11-15", "1CO.12.14-22", "1PE.4.8-11"];
const versions = { es: [149, "RVR1960"], pt: [129, "NVI"], fr: [93, "LSG"], sw: [1818, "SRUV"], ar: [13, "AVD"] };

for (const locale of translatedLocales) {
  test("translated study files, edition links and spoken lessons agree in " + locale, () => {
    const [edition, code] = versions[locale];
    assert.ok(Object.values(courseWords[locale]).every(label => label.trim()));
    for (const [i, course] of courseIds.entries()) {
      const volume = guides[locale][course];
      const pack = translatedPack(locale, course);
      assert.ok(pack.includes(volume.title));
      assert.ok(!pack.includes("undefined") && !pack.includes("null"));
      for (const [j, item] of volume.lessons.entries()) {
        const study = localLesson(locale, course, j + 1);
        assert.equal(study.item, item);
        assert.equal(study.english, courses[course].lessons[j]);
        const external = "https://www.bible.com/" + locale + "/bible/" + edition + "/" + references[4 * i + j] + "." + code;
        assert.equal(study.edition.url, external);
        assert.ok(pack.includes(external) && pack.includes(study.path));
        assert.deepEqual(study.verses, JSON.parse(webText)[study.english.passage]);
        for (const { number, text } of study.verses) assert.ok(pack.includes(number + " " + text));
        if (locale === "ar") assert.match(pack, /\u2066[٠-٩]+:[٠-٩]+–[٠-٩]+\u2069/);
        for (const value of Object.values(item)) assert.ok(study.narration.includes(value) && pack.replace(/[\u2066\u2069]/g, "").includes(value));
        assert.ok(!study.narration.includes(study.english.explore));
      }
    }
  });
}
