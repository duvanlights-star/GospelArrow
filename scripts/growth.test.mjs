import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolveObjectURL } from "node:buffer";
import ts from "typescript";
import { loadModule, moduleUrl } from "./load-module.mjs";

const { devotions } = await loadModule("../lib/learn/devotions.ts");
const { weeks, weekSelection } = await loadModule("../lib/learn/weeks.ts");
const { serviceFor } = await loadModule("../lib/learning/service.ts");
const { journeyOverview } = await loadModule("../lib/learning/milestones.ts");
const { growthReview } = await loadModule("../lib/learning/review.ts", {
  "@/lib/learn/weeks": await moduleUrl("../lib/learn/weeks.ts"),
  "./review-themes": await moduleUrl("../lib/learning/review-themes.ts"),
});
const { careNotes } = await loadModule("../lib/explore/care.ts");
const { offlineReading } = await loadModule("../lib/learning/offline.ts", {
    "@/lib/seo": await moduleUrl("../lib/seo.ts"),
    "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
    "@/lib/explore/links": await moduleUrl("../lib/explore/links.ts", { "@/lib/study/pairs": await moduleUrl("../lib/study/pairs.ts") }),
  });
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

function cycle(period) {
  return Array.from({ length: 12 }, (_, i) => new Date(period === "month" ? Date.UTC(2028, i, 1) : Date.UTC(2027, 11, 6 + 7 * i)));
}

test("revisited themes retain their week or month on screen and in the private download", () => {
  for (const [period, time, labels] of [
    ["month", "2028-03-31T23:59:59Z", ["March 2028", "February 2028", "January 2028"]],
    ["month", "2027-01-01T00:00:00Z", ["January 2027", "December 2026", "November 2026"]],
    ["week", "2027-01-04T00:00:00Z", ["Week of 4 January 2027", "Week of 28 December 2026", "Week of 21 December 2026"]],
  ]) {
    const now = new Date(time);
    const { themes } = growthReview(period, now, devotions);
    assert.deepEqual(themes.map(item => item.label), labels);
    for (const { slug, label } of themes) {
      const { guide } = growthReview(period, now, devotions, slug);
      assert.equal(guide.review.label, label);
      assert.ok(reflections.reflectionText(guide, []).split("\r\n")[0].endsWith(label));
    }
  }
});

test("reviews follow 12 weekly guides, rotate through 12 months and only offer valid public themes", () => {
  const prompts = new Set();
  for (const period of ["week", "month"]) {
    const passages = new Set();
    for (const now of cycle(period)) {
      const { guide, themes, reading } = growthReview(period, now, devotions);
      if (period === "week") assert.equal(weekSelection(undefined, now).week.devotion, reading.slug);
      assert.equal(themes.length, 3);
      assert.equal(guide.slug, themes[0].slug);
      assert.ok(web[guide.passage] && guide.prayer === reading.prayer);
      assert.equal(guide.prompts.length, 4);
      for (const prompt of guide.prompts) { assert.match(prompt, /\?/); prompts.add(prompt); }
      passages.add(guide.passage);
      for (const { slug } of themes) {
        const selected = growthReview(period, now, devotions, slug);
        assert.equal(selected.guide.slug, slug);
        assert.equal(selected.invalidTheme, false);
      }
      for (const invalid of ["__proto__", ["bad"], ["a","b"], "private-example"]) {
        const result = growthReview(period, now, devotions, invalid);
        assert.ok(result.invalidTheme);
        assert.deepEqual(result.guide, guide);
      }
    }
    assert.equal(passages.size, 12);
  }
  assert.equal(prompts.size, 96);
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
    if (careNotes[item.passage]) assert.ok(text.includes("GospelArrow reading note\r\n" + careNotes[item.passage]));
    const key = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const target = new URL(text.split("\r\n").find(line => line.startsWith("https://")));
    assert.equal(target.pathname, "/explore");
    assert.equal(target.search, "?passage=" + key(item.passage) + "&verse=" + key(item.passage.split(":")[0] + ":" + item.verse));
    for (const part of [item.passage, item.prayer, item.action, study.question, study.introduction, study.explanation, "Return to verse " + study.evidence]) assert.ok(text.includes(part), part);
    assert.ok(text.endsWith(study.choices[study.answer] + "\r\n" + study.explanation + "\r\n"));
    for (const line of web[item.passage]) assert.ok(text.includes(line.number + "  " + line.text));
  }
});

test("all 72 blank and filled TXT files are generated locally, cancelled clear preserves notes and object URLs are revoked", async () => {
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
  const useRef = initial => useState(() => ({ current: initial }))[0];
  const modules = { "react/jsx-runtime": { jsx: render, jsxs: render }, react: { useState, useRef }, "./DraftGuard": { DraftGuard: "guard" }, "@/lib/learning/reflections": reflections };
  const doc = { body: { append(a) { a.attached = true; } }, createElement(tag) {
    assert.equal(tag, "a");
    return { click() { assert.ok(this.attached); files.push([this.href, this.download]); }, remove() { this.attached = false; } };
  }};
  const exports = {};
  new Function("exports","require","document","window",js)(exports, key => modules[key], doc, { setTimeout(cb) { queue.push(cb); } });
  const flatten = node => Array.isArray(node) ? node.flatMap(flatten) : node?.props ? [node, ...flatten(node.props.children)] : [];
  const all = weeks.map(week => ({ ...week, prompts: reflections.promptsFor(week.slug), passage: devotions.find(item => item.slug === week.devotion).passage }));
  for (const period of ["week", "month"]) for (const date of cycle(period)) all.push(growthReview(period, date, devotions).guide);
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
    assert.equal(button(/^Keep/).props.autoFocus, true);
    button(/^Keep/).props.onClick();
    let restored = false;
    button(/^Clear/).props.ref({ focus() { restored = true; } });
    assert.equal(restored, true);
    assert.deepEqual(fields().map(x => x.props.value), data);
    button(/^Clear/).props.onClick();
    let focusedHeading = false;
    view().find(x => x.type === "h2").props.ref.current = { focus() { focusedHeading = true; } };
    button(/^Yes/).props.onClick();
    assert.ok(focusedHeading);
    assert.ok(view().some(x => x.props.role === "status" && x.props.children === "Notes cleared."));
    assert.ok(fields().every(x => x.props.value === ""));
  }
  assert.equal(files.length, 72);
});
