import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolveObjectURL } from "node:buffer";
import ts from "typescript";
import { loadModule } from "./load-module.mjs";

const { devotions } = await loadModule("../lib/learn/devotions.ts");
const { weeks } = await loadModule("../lib/learn/weeks.ts");
const { serviceFor } = await loadModule("../lib/learning/service.ts");
const { journeyOverview } = await loadModule("../lib/learning/milestones.ts");
const { growthReview } = await loadModule("../lib/learning/review.ts");
const { offlineReading } = await loadModule("../lib/learning/offline.ts");
const { studies } = await loadModule("../lib/explore/checks.ts");
const reflections = await loadModule("../lib/learning/reflections.ts");
const web = JSON.parse(await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8"));

test("milestones, saved readings and finished lists only use explicit library marks", () => {
  const readings = devotions.map((item, index) => ({ id: "devotion:" + item.slug, day: index + 1 }));
  const track = { label: "Explore the Gospel", id: "explore", sessions: readings.slice(0, 6) };
  const ids = readings.map(item => item.id);
  const state = { completed: ["lesson:gospel", "quiz:hope"], saved: ["post:1", ids[2], ids[0]] };
  const start = journeyOverview([track], readings, state);
  assert.deepEqual(start.milestones, []);
  assert.deepEqual(start.saved.map(x => x.day), [3, 1]);
  state.completed.push(ids[2], ids[2]);
  const partial = journeyOverview([track], readings, state);
  assert.deepEqual(partial.finished.map(x => x.day), [3]);
  assert.deepEqual(partial.saved.map(x => x.day), [1]);
  assert.equal(partial.paths[0].count, 1);
  state.completed.push(...ids, "outreach:listen");
  const full = journeyOverview([track], readings, state);
  assert.equal(full.finished.length, 30);
  assert.equal(full.saved.length, 0);
  assert.equal(full.milestones.length, 4);
  assert.equal(full.paths[0].count, 6);
  assert.equal(journeyOverview([track], readings, { saved: [], completed: [] }).milestones.length, 0);
});

test("weekly and monthly reviews respect UTC boundaries, have distinct prompts and ignore arbitrary query inputs", () => {
  const at = new Date("2027-01-03T23:59:59Z");
  const week = growthReview(undefined, at, devotions);
  const month = growthReview("month", at, devotions);
  assert.equal(week.guide.review.label, "Week of 28 December 2026");
  assert.equal(month.guide.review.label, "January 2027");
  assert.equal(growthReview("week", new Date("2027-01-04T00:00Z"), devotions).guide.review.label, "Week of 4 January 2027");
  assert.equal(new Set([...week.guide.prompts, ...month.guide.prompts]).size, 8);
  for (const { guide } of [week, month]) {
    assert.ok(web[guide.passage].length > 1);
    assert.deepEqual(reflections.promptLabels(guide), ["Scripture", "Prayer", "Service", "My next step"]);
    assert.equal(guide.prompts.length, 4);
    for (const question of guide.prompts) assert.match(question, /\?/);
  }
  for (const value of ["__proto__", ["week","month"], "private-example"]) {
    assert.deepEqual(growthReview(value, at, devotions), { ...week, invalid: true });
  }
});

test("all readings and weekly guides present a choice of safe care actions", () => {
  const steps = devotions.map(reading => serviceFor(reading.slug));
  assert.equal(steps.length, 30);
  for (const step of steps) assert.ok(step.ask && step.offer && step.practice && step.title && step.need);
  assert.equal(new Set(steps.map(step => step.need)).size, 6);
  for (const week of weeks) assert.ok(serviceFor(week.devotion));
  assert.equal(serviceFor("bread-to-share").need, "meal");
  assert.equal(serviceFor("private-example"), null);
});

test("every offline daily study contains the complete public WEB passage and cited check", () => {
  for (const item of devotions) {
    const study = studies[item.passage];
    const text = offlineReading(item, web[item.passage], study);
    for (const part of [item.passage, item.prayer, item.action, study.question, study.introduction, study.explanation, "Return to verse " + study.evidence]) assert.ok(text.includes(part), part);
    assert.ok(text.endsWith(study.choices[study.answer] + "\r\n" + study.explanation + "\r\n"));
    for (const line of web[item.passage]) assert.ok(text.includes(line.number + "  " + line.text));
  }
});

test("all 28 blank and filled TXT files are generated locally, cancelled clear preserves notes and object URLs are revoked", async () => {
  const code = await readFile(new URL("../components/learning/ReflectionNotes.tsx", import.meta.url), "utf8");
  const guard = await readFile(new URL("../components/learning/DraftGuard.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(guard + code, /localStorage|sessionStorage|fetch\(|<form|navigator\.share|console\.|supabase|data:text/);
  const js = ts.transpileModule(code, {compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }}).outputText;
  const render = (type, props) => ({type, props});
  const queue = [], files = [];
  let i = 0, states = [];
  const useState = initial => {
    const key = i++;
    if (!(key in states)) states[key] = typeof initial === "function" ? initial() : initial;
    return [states[key], value => { states[key] = typeof value === "function" ? value(states[key]) : value; }];
  };
  const modules = { "react/jsx-runtime": { jsx: render, jsxs: render }, react: { useState }, "./DraftGuard": { DraftGuard: "guard" }, "@/lib/learning/reflections": reflections };
  const doc = { body: { append(a) { a.attached = true; } }, createElement(tag) {
    assert.equal(tag, "a");
    return { click() { assert.ok(this.attached); files.push([this.href, this.download]); }, remove() { this.attached = false; } };
  }};
  const exports = {};
  new Function("exports","require","document","window",js)(exports, key => modules[key], doc, { setTimeout(cb) { queue.push(cb); } });
  const flatten = node => Array.isArray(node) ? node.flatMap(flatten) : node?.props ? [node, ...flatten(node.props.children)] : [];
  const all = weeks.map(week => ({ ...week, prompts: reflections.promptsFor(week.slug), passage: devotions.find(item => item.slug === week.devotion).passage }));
  for (const period of ["week", "month"]) all.push(growthReview(period, new Date("2026-12-26"), devotions).guide);
  for (const guide of all) {
    states = [];
    function view() { i = 0; return flatten(exports.ReflectionNotes({guide})); }
    const fields = () => view().filter(x => x.type === "textarea");
    const button = regex => view().find(x => x.type === "button" && regex.test(x.props.children));
    const data = guide.prompts.map((_, n) => "Example " + n + " · سلام");
    assert.equal(fields().length, data.length);
    for (const filled of [false, true]) {
      if (filled) fields().forEach((box, n) => box.props.onChange({ target: { value: data[n] } }));
      assert.equal(view().some(x => x.type === "guard"), filled);
      button(/^Download/).props.onClick();
      const [url, name] = files.at(-1);
      assert.equal(name, guide.review ? "growth-review-" + guide.review.period + ".txt" : "weekly-reflection.txt");
      assert.equal(await resolveObjectURL(url).text(), reflections.reflectionText(guide, filled ? data : []));
      queue.shift()();
      assert.equal(resolveObjectURL(url), undefined);
    }
    button(/^Clear/).props.onClick();
    button(/^Keep/).props.onClick();
    assert.deepEqual(fields().map(x => x.props.value), data);
    button(/^Clear/).props.onClick();
    button(/^Yes/).props.onClick();
    assert.ok(fields().every(x => x.props.value === ""));
  }
  assert.equal(files.length, 28);
});
