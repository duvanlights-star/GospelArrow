import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadModule, moduleUrl } from "./load-module.mjs";

const data = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const web = JSON.parse(data);
const devotions = await moduleUrl("../lib/learn/devotions.ts");
const { readingPlans } = await import(devotions);
const focus = await moduleUrl("../lib/learn/guidance.ts");
const { readingFocuses } = await import(focus);
const { paths } = await loadModule("../lib/learning/paths.ts", {
  "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
  "@/lib/learn/guidance": focus,
  "@/lib/learn/devotions": devotions,
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + data).toString("base64"),
  }),
});
const { progress, planText, parsePreferences, settings } = await loadModule("../lib/learning/plan.ts");

test("six unique sessions per library focus preserve all 24 WEB verses and plan destinations", () => {
  const follow = readingPlans.find(plan => plan.slug === "follow-jesus");
  assert.deepEqual(paths.map(path => path.id), readingFocuses.map(item => item.id));
  const distinct = new Set();
  for (const { sessions } of paths) {
    assert.equal(sessions.length, 6);
    for (const s of sessions) {
      const reading = follow.days[s.day - 1];
      assert.equal(s.id, "devotion:" + reading.slug);
      distinct.add(s.id);
      assert.equal(s.passage, reading.passage);
      assert.deepEqual(s.lines, web[s.passage]);
      const last = reading.endVerse ?? reading.verse;
      assert.equal(s.text, web[s.passage].filter(line => Number(line.number) >= reading.verse && Number(line.number) <= last).map(line => line.text).join(" "));
      assert.equal(s.reference, s.verse + (last > reading.verse ? "–" + last : ""));
      assert.equal(s.verse, s.passage.split(":")[0] + ":" + reading.verse);
      assert.ok(web[s.companion]?.length && s.companion !== s.passage);
      assert.match(s.compare, /\?/);
      assert.match(s.question, /\?/);
    }
  }
  assert.equal(distinct.size, 24);
});

test("paths resume saved unread readings, skip completed items and handle every completion order", () => {
  for (const path of paths) {
    const ids = path.sessions.map(session => session.id);
    for (let mask = 0; mask < 64; mask++) {
      const completed = ids.filter((_, n) => mask & (1 << n));
      const unread = ids.filter(id => !completed.includes(id));
      for (const saved of [[], [ids[4], ids[5]], [ids[0], ids[5]]]) {
        const { done, next } = progress(path, { completed: [...completed, "lesson:gospel"], saved });
        assert.equal(done, completed.length);
        assert.equal(next?.id, unread.find(id => saved.includes(id)) ?? unread[0]);
      }
    }
  }
});

test("all 36 plans include only relevant activities and public text, without library marks", () => {
  const docs = new Set();
  for (const path of paths) for (const minutes of [5, 10, 20]) for (const [setting, guide] of Object.entries(settings)) {
    const prefs = { minutes, setting };
    assert.deepEqual(parsePreferences(JSON.stringify(prefs)), prefs);
    const doc = planText(path, prefs);
    docs.add(doc);
    assert.ok(doc.includes(guide.read));
    assert.equal(doc.includes(guide.recall), minutes >= 10);
    for (const s of path.sessions) {
      assert.equal(doc.includes(s.compare), minutes === 20);
      for (const value of [s.reference, s.question, s.action, s.passage, ...web[s.passage].map(line => line.text)]) assert.ok(doc.includes(value));
    }
    assert.doesNotMatch(doc, /devotion:|@|completed|gospelarrow-path-v1/i);
  }
  assert.equal(docs.size, 36);
});

test("browser choices reject stale, malformed or inherited keys and discard unknown fields", () => {
  for (const invalid of [null, "", "null", "{", "[]", '{"minutes":"10","setting":"solo"}', '{"minutes":20,"setting":"__proto__"}',
    '{"minutes":10,"setting":"constructor"}', '{"minutes":6,"setting":"church"}', '{"minutes":10,"setting":["church"]}']) {
    assert.equal(parsePreferences(invalid), null);
  }
  assert.deepEqual(parsePreferences('{"minutes":5,"setting":"family","name":"ignore"}'), { minutes: 5, setting: "family" });
});
