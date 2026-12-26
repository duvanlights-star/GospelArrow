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
const reviews = await loadModule("../lib/learning/review.ts", {
  "@/lib/learn/weeks": await moduleUrl("../lib/learn/weeks.ts"),
  "./review-themes": await moduleUrl("../lib/learning/review-themes.ts"),
});
const { growthReview } = reviews;
const { suggestedReturn, returnReminder } = await loadModule("../lib/learning/review-reminder.ts");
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
    for (const { slug, label, href, start } of themes) {
      const target = new URL(href, "https://example.invalid");
      assert.equal(target.search, "?period=" + period + "&theme=" + slug + "&start=" + start);
      for (const reopened of [now, new Date("2032-01-03T00:00:00Z")]) {
        const { guide, invalidStart } = growthReview(period, reopened, devotions, slug, start);
        assert.equal(invalidStart, false);
        assert.equal(guide.review.label, label);
        assert.equal(guide.review.start, start);
        const download = reflections.reflectionText({ ...guide, returnUrl: target.href }, []);
        assert.ok(download.split("\r\n")[0].endsWith(label));
        assert.ok(download.endsWith(target.href));
      }
    }
  }
});

test("the archive opens every weekly and monthly theme without inferring an earlier date", () => {
  const now = new Date("2026-12-28T15:00:00Z");
  const { archive } = growthReview("week", now, devotions);
  const actions = new Set(), followUps = new Set();
  for (const kind of ["week", "month"]) {
    assert.equal(archive[kind].length, 12);
    for (const { slug, title, passage, href } of archive[kind]) {
      const { guide, reading } = growthReview(kind, now, devotions, slug);
      assert.equal(href, "/learn/review?period=" + kind + "&theme=" + slug);
      assert.equal(guide.passage, passage);
      assert.equal(guide.title, title);
      assert.equal(guide.review.start, undefined);
      assert.equal(guide.review.label, kind === "week" ? "Undated weekly review" : "Undated monthly review");
      assert.equal(guide.review.activity, reading.action);
      assert.match(guide.review.followUp, /\?$/);
      actions.add(guide.review.activity);
      followUps.add(guide.review.followUp);
      const file = reflections.reflectionText(guide, []);
      assert.ok(file.includes(guide.review.activity) && file.includes(guide.review.followUp));
      assert.doesNotMatch(file, /Week of |2026|2027/);
    }
  }
  assert.equal(actions.size, 24);
  assert.equal(followUps.size, 24);
  const psalm = growthReview("week", now, devotions, "still-waters");
  assert.equal(psalm.guide.passage, "Psalm 23:1–6");
  assert.equal(psalm.guide.review.label, "Undated weekly review");
});

test("a dated review needs a real UTC period start that matches the public schedule", () => {
  const now = new Date("2027-01-15T00:00Z");
  for (const [period, slug, invalid] of [
    ["week", "still-waters", ["2026-12-21", "2026-12-29", "2027-03-22", ["2026-12-28"]]],
    ["month", "close-to-the-vine", ["2026-12-01", "2027-01-02", "2028-01-01", ["2027-01-01", "2027-01-01"]]],
  ]) {
    const undated = growthReview(period, now, devotions, slug);
    for (const start of [...invalid, "", "private-example", "2026-13-01", "2026-02-29", "2026-12-28T00:00:00Z"]) {
      const selected = growthReview(period, now, devotions, slug, start);
      assert.ok(selected.invalidStart);
      assert.deepEqual(selected.guide, undated.guide);
      assert.equal(selected.href, undated.href);
    }
  }
});

test("the current weekly guide, reflection and review agree through a rollover and free themes stay undated", async () => {
  let now = "2026-12-27T23:59:59Z";
  class Clock extends Date {
    constructor(value) { super(value ?? now); }
  }
  const jsx = (type, props) => ({ type, props });
  const modules = {
    react: { cache: fn => fn },
    "react/jsx-runtime": { jsx, jsxs: jsx }, "next/link": { __esModule: true, default: "a" },
    "@/components/layout/AppShell": { AppShell: "shell" },
    "@/components/learning/ReflectionNotes": { ReflectionNotes: "questions" },
    "@/components/learning/ReviewReminder": { ReviewReminder: "reminder" },
    "@/components/learning/FaithInAction": { FaithInAction: "service" },
    "@/lib/learn/weeks": { weeks, weekSelection }, "@/lib/learn/devotions": { devotions },
    "@/lib/learn/readings": { getPassage: ref => web[ref] }, "@/lib/explore/care": { careNotes },
    "@/lib/learning/review": reviews, "@/lib/learning/reflections": reflections,
    "@/lib/study/pairs": await loadModule("../lib/study/pairs.ts"),
    "@/lib/seo": { siteUrl: "https://example.invalid", absoluteUrl: path => new URL(path, "https://example.invalid").href },
  };
  async function renderPage(file) {
    const source = await readFile(new URL("../app/learn/" + file + "/page.tsx", import.meta.url), "utf8");
    const js = ts.transpileModule(source, { compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
    } }).outputText;
    const exports = {};
    new Function("exports", "require", "Date", js)(exports, name => modules[name] ?? {}, Clock);
    const flatten = node => Array.isArray(node) ? node.flatMap(flatten) : node?.props ? [node, ...flatten(node.props.children)] : [];
    return async path => {
      const { searchParams } = new URL(path, "https://example.invalid");
      const query = { ...Object.fromEntries(searchParams), notes: "private-example" };
      const nodes = flatten(await exports.default({ searchParams: Promise.resolve(query) }));
      assert.ok(!JSON.stringify(nodes).includes("private-example"));
      const links = nodes.filter(node => node.type === "a").map(({ props }) => ({ ...props, href: props.href.pathname ?? props.href }));
      if (file === "week") return { links };
      const guide = nodes.find(node => node.type === "questions").props.guide;
      assert.ok(links.some(link => link.href === "/learn/plan"));
      assert.deepEqual(nodes.find(node => node.type === "reminder").props, {
        kind: guide.review?.period ?? "reflection", origin: "https://example.invalid",
      });
      return { guide, links, download: reflections.reflectionText(guide, []) };
    };
  }
  const review = await renderPage("review");
  const reflect = await renderPage("reflections");
  const week = await renderPage("week");
  const toQuestions = page => page.links.find(link => link.href.startsWith("/learn/reflections?")).href;
  const first = toQuestions(await week("/learn/week"));
  assert.equal(first, "/learn/reflections?guide=come-and-see&start=2026-12-21");
  assert.equal(toQuestions(await week("/learn/week?guide=still-waters")), "/learn/reflections?guide=still-waters");
  now = "2026-12-28T00:00:00Z";
  assert.equal(toQuestions(await week("/learn/week?guide=still-waters")), "/learn/reflections?guide=still-waters&start=2026-12-28");
  assert.equal(toQuestions(await week("/learn/week?guide=come-and-see&start=2026-12-28")), "/learn/reflections?guide=come-and-see");
  const previous = await reflect(first);
  const back = previous.links.find(link => link.href.startsWith("/learn/week?guide="));
  assert.equal(toQuestions(await week(back.href)), first);
  const forward = previous.links.find(link => link.href.startsWith("/learn/review?"));
  assert.equal((await review(forward.href)).guide.review.start, "2026-12-21");
  await review("/learn/review?period=month");
  const current = await review("/learn/review");
  const dated = current.links.filter(link => link.href.includes("&start=") && link.href.startsWith("/learn/review?"));
  const archive = current.links.filter(link => link.href.startsWith("/learn/review?") && link.href.includes("&theme=") && !link.href.includes("&start="));
  assert.equal(dated.length, 3);
  assert.equal(new Set(archive.map(link => link.href)).size, 24);
  for (const { href } of [...dated, ...archive.filter(link => link.href.endsWith("still-waters"))]) {
    const page = await review(href);
    const next = page.links.find(link => link.href.startsWith("/learn/reflections?")).href;
    const weekly = await reflect(next);
    assert.ok(weekly.links.some(link => link.href === href), "reflection returns to " + href);
    assert.ok(page.download.endsWith("https://example.invalid" + href));
    assert.ok(weekly.download.endsWith("https://example.invalid" + next));
    assert.equal(page.guide.passage, weekly.guide.passage);
    if (href.includes("&start=")) assert.ok(weekly.download.includes(page.guide.review.label));
    else assert.ok(page.download.includes("Undated") && weekly.download.includes("Undated"));
  }
});

test("return reminders are one local pause with a generic link and no theme or private answers", () => {
  const now = new Date(2028, 0, 31, 8, 0);
  assert.equal(suggestedReturn(now, "month"), "2028-02-29");
  assert.equal(suggestedReturn(now, "week"), "2028-02-07");
  assert.equal(suggestedReturn(new Date(2026, 11, 28), "reflection"), "2027-01-04");
  const origin = "https://example.invalid/learn/review?theme=still-waters&answers=private-example#notes";
  for (const [kind, path] of [["reflection", "/learn/reflections"], ["week", "/learn/review"], ["month", "/learn/review?period=month"]]) {
    const { calendar, at } = returnReminder(now, kind, "2028-02-29", "15:45", origin);
    assert.deepEqual(at, new Date(2028, 1, 29, 15, 45));
    assert.ok(calendar.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
    assert.ok(calendar.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n"));
    assert.equal(calendar.match(/BEGIN:VEVENT/g)?.length, 1);
    assert.ok(calendar.includes("SUMMARY:Time to reflect\r\n"));
    assert.ok(calendar.includes("DTSTART:20280229T154500\r\nDURATION:PT10M\r\nCLASS:PRIVATE\r\n"));
    assert.ok(calendar.includes("TRIGGER:PT0S\r\nACTION:DISPLAY\r\n"));
    assert.deepEqual(calendar.match(/https?:\/\/\S+/g), ["https://example.invalid" + path]);
    assert.doesNotMatch(calendar, /ATTENDEE|ORGANIZER|EMAIL|mailto:|RRULE|private-example|answers|still-waters|theme=|#notes/);
    assert.ok(calendar.split("\r\n").every(line => Buffer.byteLength(line) <= 75));
  }
  for (const [day, time] of [["2028-01-31", "08:00"], ["2028-02-30", "09:00"], ["2028-02-01", "25:00"], ["2028-02-01", "09:00\r\nATTENDEE:x"]]) {
    assert.ok(returnReminder(now, "week", day, time, origin).error);
  }
  assert.ok(returnReminder(now, "__proto__", "2028-02-01", "09:00", origin).error);
  assert.doesNotMatch(returnReminder(now, "month", "2028-02-01", "09:00", "http://localhost:3000").calendar, /URL:|localhost/);
});

test("return reminders reject a missing local hour rather than shifting a reader's chosen time", t => {
  const old = process.env.TZ;
  t.after(() => { if (old === undefined) delete process.env.TZ; else process.env.TZ = old; });
  process.env.TZ = "America/New_York";
  const now = new Date(2027, 2, 7, 9);
  const day = suggestedReturn(now, "week");
  assert.equal(day, "2027-03-14");
  assert.ok(returnReminder(now, "week", day, "02:30", "https://example.invalid").error);
  assert.ok(returnReminder(now, "week", day, "09:00", "https://example.invalid").calendar.includes("DTSTART:20270314T090000"));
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

test("all blank, filled and earlier-step TXT files stay local, preserve drafts on cancel and revoke object URLs", async () => {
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
  for (const period of ["week", "month"]) for (const date of cycle(period)) {
    const { guide, href } = growthReview(period, date, devotions);
    all.push({ ...guide, returnUrl: new URL(href, "https://example.invalid").href });
  }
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
    const earlier = () => view().find(x => x.props.id === "earlier-step");
    if (!guide.review) {
      assert.equal(earlier(), undefined);
      continue;
    }
    const privateStep = "Earlier goal · خاص";
    assert.equal(earlier().type, "input");
    assert.equal(earlier().props.autoComplete, "off");
    assert.equal(earlier().props.spellCheck, false);
    assert.equal(earlier().props.name, undefined);
    earlier().props.onChange({ target: { value: privateStep } });
    const guard = view().find(node => node.type === "guard");
    assert.ok(guard, "a previous step by itself needs a warning");
    guard.props.download();
    const [url] = files.at(-1);
    const text = await resolveObjectURL(url).text();
    assert.ok(text.includes(privateStep));
    assert.ok(text.endsWith(guide.returnUrl) && !guide.returnUrl.includes(privateStep));
    queue.shift()();
    let focused = false;
    fields().at(-1).props.ref.current = { focus() { focused = true; } };
    const suggest = button(/^Use this idea/);
    button(/^Use as my next step/).props.onClick();
    assert.ok(focused);
    assert.equal(fields().at(-1).props.value, privateStep);
    fields().at(-1).props.onChange({ target: { value: "A new plan" } });
    assert.ok(button(/^Use this idea/).props.disabled && button(/^Use as my next step/).props.disabled);
    suggest.props.onClick();
    assert.equal(fields().at(-1).props.value, "A new plan", "stale suggestion cannot overwrite an edit");
    fields().at(-1).props.onChange({ target: { value: "" } });
    button(/^Use this idea/).props.onClick();
    assert.equal(fields().at(-1).props.value, guide.review.activity);
    button(/^Clear/).props.onClick();
    button(/^Yes/).props.onClick();
    assert.equal(earlier().props.value, "");
    assert.ok(!view().some(x => x.type === "guard"));

    const field = id => view().find(x => x.props.id === id)?.props;
    const input = (id, value) => field(id).onChange({ target: { value } });
    const monthly = () => view().find(x => x.props["aria-controls"] === "monthly-pause")?.props;
    if (guide.review.period === "month") {
      assert.equal(monthly()["aria-expanded"], false);
      monthly().onClick();
      assert.equal(fields().length, 6);
      assert.equal(field("monthly-prayer").autoComplete, "off");
      assert.equal(field("monthly-gratitude").spellCheck, false);
      input("monthly-prayer", "A private prayer");
      input("monthly-gratitude", "A private thank you");
      monthly().onClick();
      assert.equal(fields().length, 4);
      assert.ok(view().some(x => x.type === "guard"), "collapsed monthly notes still need protection");
      monthly().onClick();
      assert.equal(field("monthly-prayer").value, "A private prayer");
    } else assert.equal(monthly(), undefined);
    input("step-choice", "release");
    assert.equal(button(/^Use as my next step/), undefined);
    assert.ok(view().some(x => x.type === "guard"));
    input("step-choice", "adapt");
    input("step-outcome", "A smaller step");
    button(/^Download/).props.onClick();
    const check = await resolveObjectURL(files.at(-1)[0]).text();
    assert.ok(check.includes("A smaller step") && check.includes("I’d like to adapt it"));
    for (const value of ["A private prayer", "A private thank you"]) assert.equal(check.includes(value), guide.review.period === "month");
    assert.ok(check.endsWith(guide.returnUrl));
    queue.shift()();
    button(/^Clear/).props.onClick();
    button(/^Yes/).props.onClick();
    assert.equal(field("step-choice").value, "");
    assert.equal(field("step-outcome").value, "");
    assert.ok(!view().some(x => x.type === "guard"));
    if (monthly()) {
      monthly().onClick();
      assert.equal(field("monthly-prayer").value, "");
      assert.equal(field("monthly-gratitude").value, "");
    }
  }
  assert.equal(files.length, 72 + 24 + 24);
});
