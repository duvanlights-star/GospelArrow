import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { loadModule } from "./load-module.mjs";

const { weeks, weekSelection } = await loadModule("../lib/learn/weeks.ts");
const { devotions } = await loadModule("../lib/learn/devotions.ts");
const { stages, promptsFor, reflectionText } = await loadModule("../lib/learning/reflections.ts");
const data = JSON.parse(await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8"));

test("a whole rotation of 12 weekly guides maps to distinct questions, complete passages and prayers", () => {
  const prompts = new Set();
  for (let index = 0; index < 12; index++) {
    const { week } = weekSelection(undefined, new Date(Date.UTC(2026, 11, 21 + 7 * index)));
    assert.equal(week, weeks[index]);
    const reading = devotions.find(entry => entry.slug === week.devotion);
    assert.ok(data[reading.passage].length > 1);
    const guide = { ...week, passage: reading.passage, prompts: promptsFor(week.slug) };
    const download = reflectionText(guide, []);
    assert.equal(guide.prompts.length, 3);
    assert.equal(download.match(/_{10,}/g)?.length, 3);
    for (const question of guide.prompts) {
      assert.match(question, /\?/);
      prompts.add(question);
    }
    for (const item of [guide.title, guide.passage, guide.prayer, ...guide.prompts, ...stages]) assert.ok(download.includes(item));
  }
  assert.equal(prompts.size, 36);
  for (const slug of ["constructor", "__proto__", "missing"]) assert.throws(() => promptsFor(slug));
});

test("the plain text copy handles Unicode, line breaks and blanks, excluding extra data and prior responses", () => {
  const guide = { ...weeks[0], prompts: promptsFor(weeks[0].slug), passage: "John 1:35–42" };
  const file = reflectionText(guide, ["Private example", "  ", "الحمد لله\nThank you", "unused"]);
  assert.ok(file.includes("Private example") && file.includes("الحمد لله\nThank you"));
  assert.equal(file.match(/_{10,}/g)?.length, 1);
  assert.ok(!file.includes("unused"));
  assert.ok(!reflectionText(guide, []).includes("Private example"));
});

test("weekly answers never go to storage, a remote API, a form or a share URL", async () => {
  const source = await readFile(new URL("../components/learning/ReflectionNotes.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /localStorage|sessionStorage|fetch\(|<form|navigator\.share|console\.|supabase|data:text/);
  assert.match(source, /URL\.revokeObjectURL/);
  assert.match(source, /autoComplete="off"/);
});
