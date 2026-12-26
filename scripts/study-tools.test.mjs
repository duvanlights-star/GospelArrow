import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadModule, moduleUrl } from "./load-module.mjs";

const data = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const source = JSON.parse(data);
const pairsModule = await moduleUrl("../lib/study/pairs.ts");
const { pairs, studyPairs, testamentPairs, comparisonFor, comparisonPath, passageKey } = await import(pairsModule);
const care = await moduleUrl("../lib/explore/care.ts");
const { careNotes, careForVerse } = await import(care);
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

test("six additional Old and New Testament comparisons connect twelve distinct guided studies", async () => {
  const { studies } = await loadModule("../lib/explore/checks.ts");
  assert.equal(testamentPairs.length, 6);
  assert.equal(new Set(studyPairs.map(pair => pair.title)).size, 18);
  assert.equal(new Set(testamentPairs.flatMap(p => [p.left, p.right])).size, 12);
  for (const { left, right, question, context } of testamentPairs) {
    assert.ok(studies[left] && studies[right]);
    assert.ok(question.includes("?") && context.length > 80);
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
