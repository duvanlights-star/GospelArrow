import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { loadModule, moduleUrl } from "./load-module.mjs";

const pairs = await moduleUrl("../lib/study/pairs.ts");
const { passageKey } = await import(pairs);
const web = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const readings = await moduleUrl("../lib/study/readings.ts", {
  "./pairs": pairs,
  "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + web).toString("base64"),
});
const { concordance, library } = await import(readings);
const { memorisePath, explorePath } = await loadModule("../lib/explore/links.ts", { "@/lib/study/pairs": pairs });
const { references, starters, memorySelection } = await loadModule("../lib/memory/selection.ts", {
  "@/lib/study/readings": readings, "@/lib/study/pairs": pairs,
  "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
});
const { findReferences, gaps, checkWording } = await loadModule("../lib/memory/practice.ts");
const { createDeck, memoryKey, readMarks, reviewQueue, reviewSchedule, dueDate, nextDelay } = await loadModule("../lib/memory/reviews.ts");
const catalogue = new Map(references.map(reference => [passageKey(reference), reference]));
const first = "mark-10-45";
const second = "john-11-35";

test("every distinct WEB verse opens by its canonical key with the concordance's full passage", () => {
  assert.ok(catalogue.size >= 1099);
  assert.equal(catalogue.size, concordance.length);
  for (const { verse, passage } of concordance) {
    const key = passageKey(verse.reference);
    const result = memorySelection(key);
    assert.equal(result.invalid, false);
    assert.equal(result.verse, verse);
    assert.equal(result.passage, passage);
    assert.equal(catalogue.get(key), verse.reference);
    assert.equal(result.explore, "/explore?passage=" + passageKey(passage.reference) + "&verse=" + key);
  }
  assert.equal(memorySelection(first).explore, "/explore?passage=mark-10-35-45&verse=mark-10-45");
  assert.equal(memorySelection(first).verse.reference, "Mark 10:45");
  for (const ref of starters) {
    const selection = memorySelection(passageKey(ref));
    assert.equal(selection.verse.reference, ref);
    assert.ok(selection.verse.text.split(/\s+/).length <= 15);
  }
});

test("difficult verses carry a reading guide and open the whole passage at the chosen verse", () => {
  for (const [verse, passage, cues] of [
    ["Genesis 22:2", "Genesis 22:1–18", ["Isaac", "11–14"]],
    ["Acts 2:36", "Acts 2:32–41", ["Peter", "forgiveness", "Jewish"]],
    ["2 Samuel 11:15", "2 Samuel 11–12", ["David", "11:27", "12:7–9"]],
    ["2 Samuel 12:14", "2 Samuel 11–12", ["David", "11:27", "12:7–9"]],
    ["1 Peter 4:8", "1 Peter 4:8–11", ["9–11", "harm"]],
  ]) {
    const key = passageKey(verse);
    const result = memorySelection(key);
    assert.equal(result.passage.reference, passage);
    assert.equal(result.explore, "/explore?passage=" + passageKey(passage) + "&verse=" + key);
    for (const cue of cues) assert.ok(result.guidance?.includes(cue), verse + " · " + cue);
  }
});

test("every source passage survives a trip to memory practice and back, including narrower overlapping readings", () => {
  for (const passage of library) for (const verse of passage.verses) {
    const href = memorisePath(passage.reference, verse.reference);
    const query = new URL(href, "https://example.test").searchParams;
    assert.deepEqual([...query.keys()], ["verse", "passage"]);
    const selected = memorySelection(query.get("verse"), query.get("passage"));
    assert.equal(selected.invalidOrigin, false);
    assert.equal(selected.passage, passage);
    assert.equal(selected.verse.text, verse.text);
    assert.equal(selected.explore, explorePath(passage.reference, verse.reference));
  }
  const narrow = memorySelection(first, "mark-10-42-45");
  assert.equal(narrow.explore, "/explore?passage=mark-10-42-45&verse=mark-10-45");
  assert.deepEqual(narrow.wider, {
    reference: "Mark 10:35–45", href: "/explore?passage=mark-10-35-45&verse=mark-10-45",
  });
});

test("invalid or unrelated sources preserve the valid verse in the widest known reading", () => {
  const fallback = memorySelection(first);
  for (const bad of ["", "john-11-32-36", "private", "__proto__", ["mark-10-42-45"], ["mark-10-42-45", "private"]]) {
    assert.deepEqual(memorySelection(first, bad), { ...fallback, invalidOrigin: true });
  }
  assert.deepEqual(memorySelection(["private"], "mark-10-42-45"), memorySelection("unknown"));
});

test("malformed and repeated keys recover without echoing any unknown text", () => {
  const initial = memorySelection();
  assert.equal(initial.invalid, false);
  assert.equal(initial.verse.reference, "Romans 12:15");
  for (const input of ["", "Mark-10-45", "john-1-999", "constructor", "__proto__", [first], [first, second], "unlisted"]) {
    assert.deepEqual(memorySelection(input), { ...initial, invalid: true });
  }
});

test("reference search retains chapter boundaries and ranks exact verses above partial matches", () => {
  const list = ["John 11:1", "1 John 1:11", "John 1:11", "John 1:12"];
  assert.equal(findReferences(list, "john 1:11")[0], "John 1:11");
  assert.equal(findReferences(list, "1john 1:11")[0], "1 John 1:11");
  assert.equal(findReferences(references, " Mark10 : 45 ")[0], "Mark 10:45");
  assert.equal(findReferences(references, second)[0], "John 11:35");
  assert.deepEqual(findReferences(references, "!!!"), []);
  assert.deepEqual(findReferences(references, ""), references);
});

test("progressive gaps and hints hide and restore words in order, even on the shortest verse", () => {
  for (const size of [2, 3, 4, 10, 81]) {
    let previous = gaps(size, 0, 0);
    assert.ok(!previous.some(Boolean));
    for (let level = 1; level <= Math.min(size, 3); level++) {
      const current = gaps(size, level, 0);
      assert.ok(current.filter(Boolean).length > previous.filter(Boolean).length);
      assert.ok(previous.every((hidden, i) => !hidden || current[i]));
      let restored = current;
      for (let hint = 1; hint <= current.filter(Boolean).length; hint++) {
        const index = restored.indexOf(true);
        const next = gaps(size, level, hint);
        assert.deepEqual(next, restored.map((value, i) => i === index ? false : value));
        restored = next;
      }
      assert.ok(!restored.some(Boolean));
      previous = current;
    }
    assert.ok(previous.every(Boolean));
  }
});

test("all readings accept changes in case, whitespace, apostrophes and punctuation", () => {
  for (const { verse: { text, reference } } of concordance) {
    const simplified = text.toUpperCase().replace(/[^\p{L}\p{N}\p{M}\s]/gu, "").replaceAll(" ", "   \n");
    assert.equal(checkWording(text, simplified).match, true, reference);
    assert.equal(checkWording(text, text).match, true, reference);
  }
  assert.equal(checkWording("God’s grace", "God's grace").match, true);
  assert.equal(checkWording("self-control", "Self control").match, true);
});

test("a cue comes only from the public verse, with order, missing and extra words checked", () => {
  const text = "Jesus wept.";
  for (const input of ["", "…", "wept Jesus", "Jesus", "Jesus wept private", "private", "Jesuswept"]) {
    const result = checkWording(text, input);
    assert.equal(result.match, false);
    assert.ok(result.message);
    assert.doesNotMatch(result.message, /private/i);
  }
  assert.ok(checkWording(text, "Jesus").message.includes("wept"));
});

function fixture(data = new Map()) {
  const timers = new Map();
  const host = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    },
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(id) { timers.delete(id); },
  });
  let date = new Date(2028, 1, 28, 23, 55);
  const changeDay = value => { date = new Date(value + "T08:00:00"); };
  const deck = createDeck(() => host, () => date);
  const subscribe = () => deck.subscribe(() => {});
  const update = (key = memoryKey) => host.dispatchEvent(Object.assign(new Event("storage"), { key }));
  const marks = () => readMarks(deck.snapshot().raw, catalogue, deck.snapshot().today);
  const change = (id, action) => deck.change(catalogue, id, action, marks().get(id));
  return { data, timers, host, deck, subscribe, update, marks, change, changeDay };
}

test("a new save is ready today, ratings space reviews over time and removal leaves other saves alone", () => {
  const { deck, data, subscribe, change, changeDay, marks } = fixture();
  assert.equal(deck.snapshot(), null);
  subscribe();
  assert.equal(data.size, 0);
  assert.equal(change(first, "comfortable"), false);
  assert.equal(change(first, "save"), true);
  assert.equal(change(first, "save"), false);
  assert.equal(dueDate(marks().get(first)), "2028-02-28");
  assert.equal(change(first, "again"), true);
  assert.equal(dueDate(marks().get(first)), "2028-02-29");
  changeDay("2028-02-29");
  assert.equal(change(first, "steady"), true);
  assert.equal(dueDate(marks().get(first)), "2028-03-03");
  change(second, "save");
  assert.deepEqual(reviewQueue(marks()).map(item => item.id), [second, first]);
  changeDay("2028-03-03");
  change(first, "comfortable");
  assert.equal(dueDate(marks().get(first)), "2028-03-17");
  change(first, "remove");
  assert.deepEqual([...marks().keys()], [second]);
  change(second, "remove");
  assert.equal(data.has(memoryKey), false);
  assert.equal(dueDate({ day: "2028-12-31", days: 1 }), "2029-01-01");
  assert.equal(nextDelay(30, "comfortable"), 30);
  assert.equal(nextDelay(30, "again"), 1);
});

test("only canonical IDs and valid dates and intervals persist, without private or unrecognised fields", () => {
  for (const bad of [null, "{", "null", "[]", "false"]) assert.equal(readMarks(bad, catalogue, "2028-02-28").size, 0);
  const { data, subscribe, change, marks } = fixture();
  const valid = { day: "2028-01-01", days: 14 };
  data.set(memoryKey, JSON.stringify({
    [first]: { ...valid, answer: "discard" }, unknown: valid, "john-3-16": { ...valid, days: 2 },
    "romans-12-15": { ...valid, day: "2027-02-29" }, "matthew-6-11": { ...valid, day: "2030-01-01" },
  }));
  subscribe();
  assert.deepEqual([...marks()], [[first, valid]]);
  assert.equal(change("not-a-verse", "save"), false);
  assert.equal(change(first, "private"), false);
  assert.ok(change(second, "save"));
  assert.deepEqual(JSON.parse(data.get(memoryKey)), { [first]: valid, [second]: { day: "2028-02-28", days: 0 } });
});

test("other tabs' changes are merged and stale reviews or removals cannot override them", () => {
  const a = fixture();
  const b = fixture(a.data);
  a.subscribe();
  b.subscribe();
  a.change(first, "save");
  b.change(second, "save");
  assert.equal(b.marks().size, 2);
  b.change(first, "steady");
  assert.equal(a.change(first, "remove"), false);
  assert.deepEqual(a.marks(), b.marks());
  a.change(first, "remove");
  assert.equal(b.change(first, "comfortable"), false);
  a.data.clear();
  b.update("unrelated");
  assert.equal(b.marks().size, 1);
  b.update(null);
  assert.equal(b.marks().size, 0);
});

test("moving back across midnight or the date line preserves saved verses during unrelated writes", () => {
  for (const earlier of ["2028-02-29", "2028-02-28"]) {
    const { data, host, subscribe, changeDay, change, marks } = fixture();
    changeDay("2028-03-01");
    subscribe();
    assert.ok(change(first, "save"));
    assert.ok(change(first, "steady"));
    const original = { day: "2028-03-01", days: 3 };
    changeDay(earlier);
    host.dispatchEvent(new Event("focus"));
    assert.deepEqual(marks().get(first), original);
    assert.ok(change(second, "save"));
    assert.deepEqual(JSON.parse(data.get(memoryKey))[first], original);
    const restored = fixture(data);
    restored.changeDay("2028-03-01");
    restored.subscribe();
    assert.equal(dueDate(restored.marks().get(first)), "2028-03-04");
    assert.ok(restored.marks().has(second));
  }
});

test("My Day and memory practice share the earliest eligible review across navigation and day changes", () => {
  const { deck, host, subscribe, changeDay, change } = fixture();
  const summary = () => reviewSchedule(deck.snapshot(), catalogue);
  assert.deepEqual(summary().due, []);
  const close = subscribe();
  change(first, "save");
  change(first, "again");
  change(second, "save");
  close();
  subscribe();
  assert.deepEqual(summary().due.map(item => item.id), [second]);
  changeDay("2028-02-29");
  host.dispatchEvent(new Event("pageshow"));
  assert.deepEqual(summary().due.map(item => item.id), [second, first]);
  change(second, "comfortable");
  assert.equal(summary().due[0].id, first);
  change(first, "remove");
  assert.equal(summary().due.length, 0);
  assert.equal(summary().ordered[0].due, "2028-03-07");
});

test("calendar rollover, focus and history restoration refresh the queue and listeners are cleaned up", () => {
  const { deck, timers, host, subscribe, changeDay } = fixture();
  const close = subscribe();
  assert.equal(timers.size, 1);
  const [[midnight, delay]] = timers;
  assert.ok(delay >= 300_000 && delay < 301_000);
  changeDay("2028-02-29");
  midnight();
  assert.equal(deck.snapshot().today, "2028-02-29");
  changeDay("2028-03-01");
  host.dispatchEvent(new Event("focus"));
  assert.equal(deck.snapshot().today, "2028-03-01");
  changeDay("2028-03-02");
  host.dispatchEvent(new Event("pageshow"));
  assert.equal(deck.snapshot().today, "2028-03-02");
  close();
  assert.equal(timers.size, 0);
});

test("blocked storage is temporary across subscriptions and preserves unrelated browser data", () => {
  for (const operation of ["access", "getItem", "setItem", "removeItem"]) {
    const { data, host, deck, marks, subscribe, change } = fixture();
    const denied = () => { throw new Error("blocked"); };
    if (operation === "access") Object.defineProperty(host, "localStorage", { get: denied });
    else host.localStorage[operation] = denied;
    data.set("unrelated", "keep");
    const close = subscribe();
    change(first, "save");
    if (operation === "removeItem") change(first, "remove");
    assert.equal(deck.snapshot().temporary, true);
    close();
    subscribe();
    assert.equal(marks().has(first), operation !== "removeItem");
    assert.equal(data.get("unrelated"), "keep");
  }
});
