import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadModule, moduleUrl } from "./load-module.mjs";

const data = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const source = JSON.parse(data);
const pairsModule = await moduleUrl("../lib/study/pairs.ts");
const { pairs, studyPairs, planPairs, testamentPairs, testamentConnections, connections, comparisonFor, comparisonPath, passageKey } = await import(pairsModule);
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

test("each five-minute question can be answered from the excerpt alone", async () => {
  const { shortQuestions, gentleAlternatives } = await loadModule("../lib/learning/short-questions.ts");
  const { devotions } = await loadModule("../lib/learn/devotions.ts");
  const { devotionVerse } = await loadModule("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + data).toString("base64"),
  });
  // Evidence for each answer must be visible even when the chapter is closed.
  const evidence = {
    "an-afternoon-with-jesus": ["stayed with him"],
    "a-seat-at-the-table": ["sick", "sinners to repentance"],
    "the-voice-by-the-road": ["what do you want", "see again"],
    "tears-for-a-friend": ["Jesus wept"],
    "a-prayer-from-the-cross": ["today", "Paradise"],
    "when-mary-hears-her-name": ["disciples"],
    "after-breakfast": ["Feed my lambs"],
    "through-the-valley": ["rod", "staff"],
    "a-long-wait": ["loving kindness", "salvation"],
    "a-closed-door": ["inner room", "Father"],
    "words-to-carry": ["heart", "might not sin"],
    "the-busy-house": ["Jesus’ feet", "heard his word"],
    "before-the-day-fills-up": ["still dark", "deserted place"],
    "close-to-the-vine": ["remains in me", "fruit"],
    "a-gift-before-the-work": ["good works"],
    "when-someone-else-succeeds": ["live by the Spirit", "walk by the Spirit"],
    "after-the-mirror": ["doers of the word"],
    "before-you-press-send": ["turns away wrath", "stirs up anger"],
    "putting-things-right": ["half of my goods", "four times"],
    "your-part-in-peace": ["if it is possible", "up to you"],
    "justice-in-small-decisions": ["act justly", "love mercy", "walk humbly"],
    "bread-to-share": ["hungry", "cast out", "naked"],
    "the-guest-list": ["resources to repay"],
    "the-best-seat": ["rich in faith"],
    "a-body-with-many-parts": ["God has set"],
    "what-you-can-offer": ["serving one another"],
    "the-clothes-tabitha-made": ["good works", "acts of mercy"],
    "comfort-to-pass-on": ["sufferings", "comfort"],
    "on-the-mountain": ["bowed down", "doubted"],
    "a-future-with-god": ["every tear", "Death will be no more"],
  };
  assert.equal(devotions.length, 30);
  assert.deepEqual(Object.keys(shortQuestions).sort(), devotions.map(d => "devotion:" + d.slug).sort());
  assert.equal(new Set(Object.values(shortQuestions)).size, devotions.length);
  for (const devotion of devotions) {
    const { text } = devotionVerse(devotion);
    const question = shortQuestions["devotion:" + devotion.slug];
    assert.match(question, /^[^?]{15,120}\?$/);
    for (const answer of evidence[devotion.slug]) {
      assert.ok(text.toLowerCase().includes(answer.toLowerCase()), devotion.slug + " · " + answer);
    }
  }
  assert.doesNotMatch(shortQuestions["devotion:before-the-day-fills-up"], /town|preach/i);
  assert.doesNotMatch(shortQuestions["devotion:after-the-mirror"], /mirror/i);
  assert.doesNotMatch(shortQuestions["devotion:the-clothes-tabitha-made"], /clothes|Peter/i);
  for (const key of Object.keys(gentleAlternatives)) assert.ok(shortQuestions[key], key);
  assert.match(gentleAlternatives["devotion:a-seat-at-the-table"], /private.*[Nn]o one needs to share/);
  assert.match(gentleAlternatives["devotion:a-prayer-from-the-cross"], /silently.*no need to name/);
  assert.match(gentleAlternatives["devotion:your-part-in-peace"], /safe distance/);
});

async function loadPlans() {
  return loadModule("../lib/learning/paths.ts", {
    "@/lib/explore/care": care,
    "@/lib/learn/guidance": await moduleUrl("../lib/learn/guidance.ts"),
    "@/lib/learn/devotions": await moduleUrl("../lib/learn/devotions.ts"),
    "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
      "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + data).toString("base64"),
    }),
  });
}

test("the hope comparison distinguishes the two announcements in the displayed WEB text of Revelation 21", async () => {
  const { sevenDayPlans } = await loadPlans();
  const session = sevenDayPlans.find(plan => plan.id === "hope").sessions[5];
  assert.equal(session.passage, "Revelation 21:1–5");
  assert.match(session.lines[2].text, /voice out of heaven/);
  assert.match(session.lines[3].text, /Death will be no more/);
  assert.match(session.lines[4].text, /sits on the throne.*making all things new/);
  assert.match(session.compare, /voice from heaven.*21:3–4.*one on the throne.*verse 5/);
});

test("every plan opens the same daily question in Study Tools and its own guide in each language", async () => {
  const { discipleshipPlans } = await loadPlans();
  for (const plan of discipleshipPlans) {
    const titles = new Set();
    for (const { id, passage, companion, compare } of plan.sessions) {
      const guide = connectionFor(passage, companion);
      assert.equal(guide?.question, compare, id);
      titles.add(guide.title);
      for (const code of localeIds) {
        const item = connectionFor(passage, companion, code);
        assert.ok(item?.interpretation && item.family && item.group, id + " " + code);
        assert.equal(connectionFor(companion, passage, code).question, item.question);
      }
    }
    assert.equal(titles.size, 30);
    for (const entry of planPairs) assert.ok(titles.has(entry.title));
  }
});

test("John ends with Mary’s report while Luke records the hearers’ response and Peter’s visit", () => {
  const john = "John 20:11–18";
  const luke = "Luke 24:1–12";
  const guide = connectionFor(john, luke);
  assert.match(source[john].at(-1).text, /Mary Magdalene.*told the disciples.*seen the Lord/);
  assert.match(source[luke].at(-2).text, /didn’t believe/);
  assert.match(source[luke].at(-1).text, /Peter.*ran to the tomb.*wondering/);
  assert.match(guide.question, /Mary report in John.*Luke record.*11–12/);
  for (const code of localeIds) {
    const { question } = connectionFor(john, luke, code);
    assert.match(question, code === "ar" ? /١١.*١٢/u : /11.*12/);
  }
});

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

test("forty-seven comparisons preserve the original twenty-four and add twenty-three distinct plan pairs", async () => {
  const { studies } = await loadModule("../lib/explore/checks.ts");
  assert.equal(testamentPairs.length, 12);
  assert.equal(new Set(studyPairs.map(pair => pair.title)).size, 47);
  assert.equal(new Set(studyPairs.map(pair => [pair.left, pair.right].sort().join("|"))).size, 47);
  assert.equal(testamentConnections.length, 14);
  assert.equal(new Set(testamentConnections.flatMap(p => [p.left, p.right])).size, 28);
  assert.equal(planPairs.length, 23);
  assert.deepEqual(connections.slice(24), planPairs);
  assert.equal(connections.length, 47);
  assert.equal(new Set(connections.flatMap(p => [p.left, p.right])).size, 61);
  assert.deepEqual(new Set(connections), new Set(studyPairs));
  assert.deepEqual(connections.slice(0, 14), testamentConnections);
  for (const pair of connections) {
    const { left, right, question, context } = pair;
    assert.ok(studyPairs.includes(pair));
    assert.ok(studies[left] && studies[right]);
    assert.ok(question.includes("?") && context.length > 80);
  }
});

test("each comparison keeps its own WEB setting and all six guides when the readings swap sides", () => {
  const cues = {
    "Who gets a good seat?": ["favoritism to the great", "gold ring"],
    "When prayer is hard": ["How long", "Spirit himself makes intercession"],
    "Love at the door": ["every yoke", "world’s goods"],
    "Learning to love a neighbour": ["teach them diligently", "Samaritan"],
    "Time to listen": ["wrath", "mirror"],
    "A promise for creation": ["rainbow", "every tear"],
    "Whose sheep are they?": ["my shepherd", "Feed my sheep"],
    "A cry that gets heard": ["heard their cry", "Bartimaeus"],
    "Making things right": ["humbly", "four times"],
    "Company in grief": ["Orpah", "Jesus wept"],
    "Making room to listen": ["my lips", "Jesus’ feet"],
    "Trust under the stars": ["stars", "Holy Spirit"],
    "Blessing beyond home": ["families of the earth", "all nations"],
    "Joy worth sharing": ["laugh with me", "Weep with those"],
    "Leading by serving": ["right hand", "form of a servant"],
    "Faith with questions": ["heir", "How long"],
    "Promises across generations": ["father of a multitude", "every living creature"],
    "A place at the table": ["tax collectors", "repay you"],
    "Receiving mercy": ["remember me", "gift of God"],
    "Witnesses of the resurrection": ["hands and my feet", "appeared to Cephas"],
    "Hearing good news": ["what shall we do", "without a preacher"],
    "Opening a home": ["my house and stay", "assembly that is in their house"],
    "Belonging to one body": ["weaker are necessary", "gifts differing"],
    "Gifts in action": ["received a gift", "in deed and truth"],
    "Two calls to follow": ["brought him to Jesus", "left their nets"],
    "What are you asking for?": ["see again", "right hand"],
    "News from the tomb": ["seen the Lord", "wondering"],
    "Peter’s replies": ["Feed my sheep", "deny me three times"],
    "Two tax collectors": ["four times", "tax office"],
    "Prayer alone and with friends": ["deserted place", "watch with me"],
    "Behind a closed door": ["in secret", "daily bread"],
    "Words for the journey": ["my heart", "walk by the way"],
    "On the road and at home": ["anxious and troubled", "wounds"],
    "Fruit that grows": ["remains in the vine", "patience"],
    "Listening that lasts": ["mirror", "heard his word"],
    "A companion on the road": ["you are with me", "where you go"],
    "Tears beside a friend": ["Jesus wept", "weep with those"],
    "Mercy and a future": ["rich in mercy", "eternal life"],
    "Comfort to share": ["comfort those", "God’s love"],
    "Sent with a promise": ["some doubted", "with you"],
    "What lasts beyond tears": ["making all things new", "eternal weight"],
    "Peace within reach": ["if it is possible", "they comfort me"],
    "A fair hearing": ["act justly", "favoritism"],
    "When good wishes fall short": ["your bread", "body needs"],
    "From invitation to welcome": ["repay you", "good place"],
    "A garment and an open home": ["garments", "my house and stay"],
    "When another person thrives": ["envying one another", "remains in me"],
  };
  assert.deepEqual(Object.keys(cues).sort(), connections.map(pair => pair.title).sort());
  const prompts = new Set();
  for (const { left, right, title, context, question } of connections) {
    for (const [i, passage] of [left, right].entries()) {
      assert.ok(source[passage].some(line => line.text.toLowerCase().includes(cues[title][i].toLowerCase())), passage);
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
  assert.equal(prompts.size, 47 * 6 * 3);
  for (const locale of localeIds) {
    const abramAndPsalm = connectionFor("Genesis 15:1–6", "Psalm 13:1–6", locale);
    const abramAndRomans = connectionFor("Genesis 15:1–6", "Romans 5:1–5", locale);
    assert.notEqual(abramAndPsalm.interpretation, abramAndRomans.interpretation);
  }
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
