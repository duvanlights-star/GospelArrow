import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadModule, moduleUrl } from "./load-module.mjs";

const data = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const source = JSON.parse(data);
const pairsModule = await moduleUrl("../lib/study/pairs.ts");
const { pairs, studyPairs, testamentPairs, connections, comparisonFor, comparisonPath, passageKey } = await import(pairsModule);
const { connectionFor } = await loadModule("../lib/study/connections.ts", { "./pairs": pairsModule });
const { localeIds } = await loadModule("../lib/gospel/languages.ts");
const care = await moduleUrl("../lib/explore/care.ts");
const { careNotes, careForVerse, translatedCare } = await import(care);
const { studySheet } = await loadModule("../lib/study/sheet.ts", { "@/lib/explore/care": care });
const { books, library, concordance, compareSelection, matchPattern, searchVerses, studyStart } =
  await loadModule("../lib/study/readings.ts", {
    "./pairs": pairsModule,
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + data).toString("base64"),
  });
const search = (term, book = "", whole = true) => searchVerses(matchPattern(term, whole), book);
const { courses } = await loadModule("../lib/courses/curriculum.ts");

test("the initial comparison ships only two passages, book names and the reference catalogue", () => {
  for (const pair of studyPairs) {
    const query = { left: passageKey(pair.left), right: passageKey(pair.right) };
    const initial = studyStart(query);
    assert.deepEqual(initial, {
      ...compareSelection(query), books, count: concordance.length,
      references: library.map(row => row.reference),
    });
    assert.equal(initial.left.reference, pair.left);
    assert.equal(initial.right.reference, pair.right);
    assert.ok(JSON.stringify(initial).length < data.length / 8);
  }
  const invalid = studyStart({ left: ["private-example"], right: "unknown" });
  assert.ok(invalid.invalid);
  assert.ok(!JSON.stringify(invalid).includes("private-example"));
});

test("the concordance keeps exact WEB text once per verse, even across chapters or overlapping passages", () => {
  assert.equal(library.length, Object.keys(source).length);
  assert.equal(new Set(library.map(p => passageKey(p.reference))).size, library.length);
  assert.ok(books.includes("2 Samuel") && books.includes("1 Corinthians"));
  assert.equal(new Set(concordance.map(row => row.verse.reference)).size, concordance.length);
  assert.ok(concordance.length > 1000);
  for (const { reference, verses } of library) {
    assert.deepEqual(verses.map(({ number, text }) => ({ number, text })), source[reference]);
    for (const verse of verses) {
      assert.match(verse.reference, /^(?:[12] )?[a-z ]+ \d+:\d+$/i);
      assert.equal(concordance.find(row => row.verse.reference === verse.reference)?.verse.text, verse.text);
    }
  }
  assert.equal(search("2 Samuel 12:1").length, 1);
  assert.equal(search("2 Samuel 12:1")[0].passage.reference, "2 Samuel 11–12");
  assert.equal(search("Mark 10:45")[0].passage.reference, "Mark 10:35–45");
  assert.equal(search("John 20:12").length, 1);
});

test("verse search handles words, phrases, punctuation, book filters and literal symbols", () => {
  assert.deepEqual(search("  "), []);
  assert.ok(search("love").length > 0);
  assert.ok(search("love", "", false).length > search("love").length);
  assert.deepEqual(search(" SON   of MAN ", "Mark"), search("Son of Man", "Mark"));
  assert.ok(search("son of man", "Mark").some(row => row.verse.reference === "Mark 10:45"));
  assert.ok(search("son of man", "Mark").every(row => row.passage.book === "Mark"));
  assert.deepEqual(search("Mark 10:45", "Acts"), []);
  assert.deepEqual(search("God's"), search("God’s"));
  for (const term of [".*", "[(", "\\d+", "$^", "<script>", "a{1,2}", "(.+)+"]) assert.deepEqual(search(term), []);
});

test("numbered books stay separate even for identical chapter and verse numbers", () => {
  const refs = term => search(term).map(hit => hit.verse.reference);
  assert.deepEqual(refs("John 3:16"), ["John 3:16"]);
  assert.deepEqual(refs("1 John 3:16"), ["1 John 3:16"]);
  assert.deepEqual(refs("john 3 : 16 – 17"), ["John 3:16", "John 3:17"]);
  assert.deepEqual(refs("1 John 3:16-17"), ["1 John 3:16", "1 John 3:17"]);
  assert.deepEqual(refs("John 3:17-16"), []);
  assert.equal(refs("John 3").length, 17);
  assert.equal(refs("Mark 10:42–45").length, 4);
  assert.equal(refs("2 Samuel 11:27").length, 1);
});

test("twelve additional and two course comparisons connect twenty-eight distinct guided studies", async () => {
  const { studies } = await loadModule("../lib/explore/checks.ts");
  assert.equal(testamentPairs.length, 12);
  assert.equal(new Set(studyPairs.map(pair => pair.title)).size, 24);
  assert.equal(connections.length, 14);
  assert.equal(new Set(connections.flatMap(p => [p.left, p.right])).size, 28);
  for (const pair of connections) {
    const { left, right, question, context } = pair;
    assert.ok(studyPairs.includes(pair));
    assert.ok(studies[left] && studies[right]);
    assert.ok(question.includes("?") && context.length > 80);
  }
});

test("each comparison keeps its own WEB setting and all six guides when the readings swap sides", () => {
  const cues = {
    "Leviticus 19:15–18": ["favoritism to the great", "gold ring"],
    "Psalm 13:1–6": ["How long", "Spirit himself makes intercession"],
    "Isaiah 58:6–10": ["every yoke", "world’s goods"],
    "Deuteronomy 6:4–9": ["teach them diligently", "Samaritan"],
    "Proverbs 15:1–4": ["wrath", "mirror"],
    "Genesis 9:8–17": ["rainbow", "every tear"],
    "Psalm 23:1–6": ["my shepherd", "Feed my sheep"],
    "Exodus 3:1–12": ["heard their cry", "Bartimaeus"],
    "Micah 6:6–8": ["humbly", "four times"],
    "Ruth 1:1–18": ["Orpah", "Jesus wept"],
    "Psalm 119:9–16": ["my lips", "Jesus’ feet"],
    "Genesis 15:1–6": ["stars", "Holy Spirit"],
    "Genesis 12:1–9": ["families of the earth", "all nations"],
    "Genesis 21:1–7": ["laugh with me", "Weep with those"],
  };
  assert.deepEqual(Object.keys(cues).sort(), connections.map(pair => pair.left).sort());
  const prompts = new Set();
  for (const { left, right, title, context, question } of connections) {
    for (const [i, passage] of [left, right].entries()) {
      assert.ok(source[passage].some(line => line.text.toLowerCase().includes(cues[left][i].toLowerCase())), passage);
    }
    const english = connectionFor(left, right);
    assert.equal(english.title, title);
    assert.equal(english.question, question);
    assert.equal(english.context, context);
    for (const locale of localeIds) {
      const guide = connectionFor(left, right, locale);
      assert.deepEqual(guide, connectionFor(right, left, locale));
      for (const key of ["title", "context", "question", "interpretation", "family", "group"]) {
        const text = guide[key];
        const label = left + " " + locale + " " + key;
        assert.ok(text && text.trim() === text, label);
        assert.doesNotMatch(text, /[<>*]|https?:/u, label);
        if (locale !== "en") assert.notEqual(text, english[key], label);
        if (locale === "ar") assert.match(text, /[ء-ي]/u, label);
        if (["question", "family", "group"].includes(key)) {
          assert.match(text, locale === "ar" ? /؟$/u : /\?$/u, label);
          assert.ok(!prompts.has(text), label);
          prompts.add(text);
        }
      }
    }
  }
  assert.equal(connectionFor("Psalm 13:1–6", "James 2:1–5"), undefined);
  assert.equal(connectionFor("constructor", "Romans 8:26–27"), undefined);
  assert.equal(connectionFor(pairs[0].left, pairs[0].right), undefined);
});

test("the questions distinguish the law’s powerful party from clothing, and our uncertainty from the Spirit’s groans", () => {
  const judgement = connectionFor("Leviticus 19:15–18", "James 2:1–5");
  assert.match(judgement.interpretation, /poor or the powerful/);
  assert.match(judgement.interpretation, /fine clothes/);
  const prayer = connectionFor("Psalm 13:1–6", "Romans 8:26–27");
  assert.match(prayer.interpretation, /unsure how to pray/);
  assert.match(prayer.interpretation, /groans to the Spirit/);
});

test("care notes stay with each verse in all six languages, including the saying Jesus rejects in Matthew 5", () => {
  assert.match(source["Matthew 5:43–48"][0].text, /heard.*hate your enemy/);
  assert.match(source["Matthew 5:43–48"][1].text, /love your enemies/);
  assert.match(careForVerse("Matthew 5:43"), /rejects.*hate.*44.*love.*danger/);
  assert.equal(careForVerse("Matthew 5:44"), careForVerse("Matthew 5:43"));
  assert.equal(careForVerse("Matthew 5:42"), undefined);
  assert.equal(translatedCare("__proto__", "es"), undefined);
  for (const passage of Object.keys(careNotes)) {
    const translations = new Set();
    const reading = library.find(row => row.reference === passage);
    for (const locale of localeIds) {
      const guide = translatedCare(passage, locale);
      assert.ok(guide && guide.trim() === guide, passage + " " + locale);
      if (locale === "ar") assert.match(guide, /[ء-ي]/u);
      if (passage === "Matthew 5:43–48") assert.match(guide, locale === "ar" ? /٤٣.*٤٤/u : /43.*44/);
      for (const verse of reading.verses) assert.equal(careForVerse(verse.reference, locale), guide);
      translations.add(guide);
    }
    assert.equal(translations.size, localeIds.length);
  }
});

test("every deeper lesson opens its own related passage and explanatory comparison", () => {
  const corpus = Object.values(courses).flatMap(course => course.lessons.map(item => item.passage));
  assert.deepEqual(pairs.map(p => p.left).sort(), corpus.sort());
  for (const { left, right, context, question } of pairs) {
    const path = comparisonFor(left);
    assert.ok(context.length > 80 && question.includes("?"));
    assert.equal(path, comparisonPath(left, right));
    const query = Object.fromEntries(new URL(path, "https://example.org").searchParams);
    const result = compareSelection(query);
    assert.equal(result.invalid, false);
    assert.equal(result.left.reference, left);
    assert.equal(result.right.reference, right);
  }
  assert.equal(comparisonFor("missing"), "/study-tools");
});

test("unsupported, repeated or identical comparison parameters fall back to two different readings", () => {
  const key = passageKey(pairs[1].left);
  assert.equal(compareSelection({}).invalid, false);
  for (const input of [{ left: "", right: key }, { left: key, right: key }, { left: ["bad", key], right: key },
    { left: "__proto__" }, { right: "unknown" }, { left: "constructor", right: "bad" }]) {
    const result = compareSelection(input);
    assert.ok(result.invalid && result.left !== result.right);
    assert.equal(result.left.reference, pairs[0].left);
  }
});

test("the study sheet includes the chosen verses in order and only explicitly entered notes", () => {
  const verses = ["John 20:12", "2 Samuel 12:1"].map(q => search(q)[0].verse);
  const output = studySheet(verses, "  A question about mercy  ");
  assert.ok(output.includes("World English Bible") && output.includes("My notes\r\n\r\nA question about mercy"));
  assert.ok(output.indexOf(verses[0].text) < output.indexOf(verses[1].text));
  assert.ok(!studySheet(verses, "  ").includes("My notes"));
  assert.ok(!output.includes("https://"));
});

test("study sheets retain each pastoral note once and distinguish it from Scripture", () => {
  for (const [reference, note] of Object.entries(careNotes)) {
    const { verses } = library.find(item => item.reference === reference);
    for (const verse of verses) assert.equal(careForVerse(verse.reference), note);
    const output = studySheet(verses, "");
    assert.equal(output.split(note).length, 2);
    assert.ok(output.includes("GospelArrow reading note\r\n" + note));
    assert.ok(output.indexOf(note) < output.indexOf("World English Bible"));
  }
  for (const ref of ["2 Peter 4:8", "Acts 2:42", "1 Samuel 12:1", "Genesis 22:19"]) assert.equal(careForVerse(ref), undefined);
});
