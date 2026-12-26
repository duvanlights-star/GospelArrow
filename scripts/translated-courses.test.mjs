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
  const { careNotes, translatedCare } = await loadModule("../lib/explore/care.ts");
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
      assert.equal(note, translatedCare(passage, locale), passage + " " + locale);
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

test("all 310 translated checks retain the English answer order and cite the matching WEB verse", async () => {
  const { studies } = await loadModule("../lib/explore/checks.ts");
  const { translatedChecks } = await loadModule("../lib/explore/translated-checks.ts");
  const web = JSON.parse(webText);
  // One distinguishing part of each correct answer, in es, pt, fr, sw, ar order.
  // This catches translated choices that have moved relative to the source key.
  const cues = {
    "Genesis 12:1–9": ["familias", "famílias", "familles", "Familia", "عائلات"],
    "Genesis 15:1–6": ["descendientes", "descendentes", "descendants", "wazao", "نسله"],
    "Genesis 17:1–8": ["naciones", "nações", "nations", "mataifa", "لأمم"],
    "Genesis 21:1–7": ["Todos", "Todos", "Tous", "Wote", "يسمع"],
    "Mark 2:13–17": ["discípulos", "discípulos", "disciples", "Wanafunzi", "تلاميذ"],
    "Mark 10:35–45": ["vida", "vida", "vie donnée", "maisha", "حياته"],
    "Luke 23:39–43": ["juntos", "juntos", "jour même", "pamoja", "اليوم"],
    "Luke 24:36–49": ["Jerusalén", "Jerusalém", "Jérusalem", "Yerusalemu", "أورشليم"],
    "Acts 2:32–41": ["lejanos", "longe", "au loin", "mbali", "البعيدين"],
    "Acts 16:11–15": ["casa", "casa", "chez elle", "nyumbani", "بيتها"],
    "1 Corinthians 12:14–22": ["necesita", "precisa", "besoin", "unavihitaji", "يحتاج"],
    "1 Peter 4:8–11": ["Dios", "Deus", "Dieu", "Mungu", "الله"],
    "John 1:35–42": ["acompañarlo", "acompanhá-lo", "le suivre", "waende", "لمرافقته"],
    "Mark 10:46–52": ["qué quiere", "ele quer", "veut", "anataka", "يريد"],
    "John 11:32–36": ["cariño", "Carinho", "affection", "Upendo", "محبّته"],
    "John 20:11–18": ["nombre", "nome", "nom", "jina", "باسمها"],
    "John 21:15–19": ["ovejas", "ovelhas", "brebis", "kondoo", "خرافه"],
    "Psalm 23:1–6": ["pastor", "pastor", "berger", "Mchungaji", "الراعي"],
    "Psalm 13:1–6": ["misericordioso", "bondoso", "bonté", "Fadhili", "رحمة"],
    "Matthew 6:5–8": ["necesidades", "necessidades", "besoins", "mahitaji", "حاجاتنا"],
    "Psalm 119:9–16": ["pecar", "pecar", "pécher", "dhambi", "يخطئ"],
    "Luke 10:38–42": ["pies", "pés", "pieds", "miguuni", "قدمي"],
    "Mark 1:35–39": ["predicar", "pregar", "prêcher", "Kuhubiri", "ليبشّر"],
    "John 15:1–8": ["la vid", "videira", "la vigne", "mzabibu", "بالكرمة"],
    "Ephesians 2:4–10": ["camino", "caminho", "chemin", "njia", "الطريق"],
    "Galatians 5:22–26": ["envidiarse", "invejar", "envier", "wivu", "التحاسد"],
    "James 1:19–25": ["Olvida", "Esquece", "oublie", "Anasahau", "ينسى"],
    "Proverbs 15:1–4": ["árbol", "árvore", "arbre", "Mti", "شجرة"],
    "Luke 19:1–10": ["Cuatro", "Quatro", "Quatre", "nne", "أربعة"],
    "Romans 12:14–18": ["posible", "possível", "possible", "ikiwezekana", "أمكن"],
    "Micah 6:6–8": ["Justicia", "Justiça", "justice", "Haki", "العدل"],
    "Isaiah 58:6–10": ["pan", "pão", "pain", "mkate", "الخبز"],
    "Luke 14:12–14": ["devolver", "retribuir", "rendre", "Hawana", "يردّون"],
    "James 2:1–5": ["apariencia", "aparência", "apparence", "sura", "مظهره"],
    "Acts 9:36–42": ["ropa", "roupas", "vêtements", "Nguo", "الثياب"],
    "2 Corinthians 1:3–7": ["Consolar", "Consolar", "Réconforter", "Kuwafariji", "تعزية"],
    "Matthew 28:16–20": ["seguirá", "permanecerá", "rester avec", "Ataendelea", "سيبقى"],
    "Revelation 21:1–5": ["lágrimas", "lágrimas", "larmes", "machozi", "دموعهم"],
    "Mark 1:16–20": ["trabajadores", "empregados", "ouvriers", "Wafanyakazi", "الأجراء"],
    "Luke 24:1–12": ["Galilea", "Galileia", "Galilée", "Galilaya", "الجليل"],
    "Luke 22:54–62": ["tres veces", "três vezes", "trois", "mara tatu", "ثلاث"],
    "Matthew 26:36–44": ["velen", "vigiem", "veiller", "kukesha", "يسهروا"],
    "Luke 11:1–4": ["Cada día", "Todos os dias", "Chaque jour", "Kila siku", "كلّ يوم"],
    "Romans 8:26–27": ["Espíritu", "Espírito", "Esprit", "Roho", "الروح"],
    "Deuteronomy 6:4–9": ["postes", "batentes", "montants", "miimo", "قوائم"],
    "Luke 10:25–37": ["misericordia", "misericórdia", "compassion", "rehema", "الرحمة"],
    "Galatians 5:16–25": ["dominio propio", "domínio próprio", "maîtrise", "kiasi", "ضبط النفس"],
    "Ruth 1:1–18": ["Deja", "Para de", "cesse", "Anaacha", "تكفّ"],
    "Titus 3:4–7": ["misericordia", "misericórdia", "miséricorde", "rehema", "رحمته"],
    "Romans 5:1–5": ["amor", "amor", "amour", "Upendo", "محبّة"],
    "Exodus 3:1–12": ["con él", "com ele", "avec lui", "pamoja", "معه"],
    "2 Corinthians 4:16–18": ["Día a día", "Dia após dia", "Jour après jour", "Siku baada", "فيومًا"],
    "Leviticus 19:15–18": ["justicia", "justiça", "justice", "haki", "بالعدل"],
    "James 2:14–18": ["cuerpo", "corpo", "corps", "mwili", "جسده"],
    "Romans 12:1–15": ["Cristo", "Cristo", "Christ", "Kristo", "المسيح"],
    "1 John 3:16–18": ["verdad", "verdade", "vérité", "kweli", "الحقّ"],
    "Galatians 6:9–10": ["todos", "todos", "tous", "Wote", "الجميع"],
    "Philippians 2:3–8": ["demás", "outros", "autres", "wengine", "الآخرين"],
    "Genesis 9:8–17": ["arcoíris", "arco-íris", "arc-en-ciel", "Upinde", "قوس"],
    "1 Corinthians 15:1–11": ["Resucitó", "Ressuscitou", "ressuscité", "Alifufuliwa", "قام"],
    "Romans 10:13–15": ["enviadas", "enviadas", "envoyées", "watumwe", "يُرسَلوا"],
    "Romans 16:3–5": ["Priscila", "Priscila", "Prisca", "Prisila", "بريسكلا"],
  };
  assert.deepEqual(translatedLocales, ["es", "pt", "fr", "sw", "ar"]);
  assert.equal(Object.keys(studies).length, 62);
  assert.deepEqual(Object.keys(translatedChecks).sort(), Object.keys(studies).sort());
  assert.deepEqual(Object.keys(cues).sort(), Object.keys(studies).sort());
  const questions = new Set();
  for (const [passage, versions] of Object.entries(translatedChecks)) {
    const source = studies[passage];
    assert.ok(web[passage].some(line => line.number === String(source.evidence)), passage);
    assert.deepEqual(Object.keys(versions).sort(), [...translatedLocales].sort());
    for (const [index, locale] of translatedLocales.entries()) {
      const label = passage + " " + locale;
      const { question, choices, explanation } = versions[locale];
      assert.deepEqual(Object.keys(versions[locale]).sort(), ["choices", "explanation", "question"]);
      assert.notEqual(question, source.question, label);
      assert.match(question, locale === "ar" ? /؟$/u : /\?$/u, label);
      if (locale === "es") assert.ok(question.startsWith("¿"), label);
      assert.equal(choices.length, 3, label);
      assert.equal(new Set(choices).size, 3, label);
      const cue = cues[passage][index];
      assert.deepEqual(choices.filter(choice => choice.includes(cue)), [choices[source.answer]], label + " · " + cue);
      for (const phrase of [question, ...choices, explanation]) {
        assert.ok(phrase.trim() && phrase === phrase.trim(), label);
        assert.doesNotMatch(phrase, /[<>*|]|https?:/u, label);
        assert.match(phrase, locale === "ar" ? /[ء-ي]/u : /[A-Za-z]/u, label);
      }
      const verse = locale === "ar"
        ? String(source.evidence).replace(/\d/g, n => "٠١٢٣٤٥٦٧٨٩"[Number(n)])
        : String(source.evidence);
      if (passage === "Psalm 13:1–6" && locale === "fr") {
        // The WEB verse stays selected on the page. The linked LSG edition
        // numbers the heading separately and combines the final lines.
        assert.equal(verse, "5");
        assert.match(web[passage].find(line => line.number === verse).text, /trust in your loving kindness/);
        assert.match(explanation, /WEB v\. 5 · LSG v\. 6/);
        assert.deepEqual(explanation.match(/[0-9]+/g), ["5", "6"]);
      } else {
        assert.deepEqual(explanation.match(/[0-9٠-٩]+/gu), [verse], label);
      }
      assert.ok(explanation.length > 30 && explanation !== source.explanation, label);
      questions.add(question);
    }
  }
  assert.equal(questions.size, 62 * 5);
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
