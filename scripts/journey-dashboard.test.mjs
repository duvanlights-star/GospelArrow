import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { loadModule } from "./load-module.mjs";

// Exercise the real projections and client controls using a replaceable
// reading context. Account isolation and recovery run in return-provider.
const require = createRequire(import.meta.url);
const modules = {};
async function compile(file) {
  const source = await readFile(new URL("../" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022,
  } });
  const exports = {};
  new Function("exports", "require", outputText)(exports, name => modules[name] ?? require(name));
  return exports;
}

for (const name of ["community/studies", "learn/devotions", "learn/guidance", "learn/journeys", "learn/library", "learn/practice-progress",
  "learn/return", "learn/weeks", "study/pairs", "explore/care", "learning/dashboard", "learning/milestones", "learning/preview", "learning/plan"]) {
  modules["@/lib/" + name] = await loadModule("../lib/" + name + ".ts");
}
const { journeys, journeyPath } = modules["@/lib/learn/journeys"];
const { studies, studyPath, studySelection } = modules["@/lib/community/studies"];
modules["@/lib/learn/achievement-catalogue"] = {
  achievementCatalogue: { journeys: journeys.map(journeyPath), studies: studies.map(studyPath) },
};
modules["@/lib/learn/week-links"] = await compile("lib/learn/week-links.ts");
modules["@/lib/learn/web-readings.json"] = JSON.parse(await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8"));
modules["@/lib/learn/readings"] = await compile("lib/learn/readings.ts");
modules["./paths"] = await compile("lib/learning/paths.ts");
modules["./dashboard"] = modules["@/lib/learning/dashboard"];
const { outsidePaths, tracks, readingList, guidedJourneys, groupStudies, planDays } = await compile("lib/learning/overview.ts");
const { emptyLibrary, updateReading } = modules["@/lib/learn/library"];
const { pathPreview } = modules["@/lib/learning/preview"];
let reading;
modules["@/components/learn/ReadingProvider"] = { useReading: () => reading };
modules["@/components/memory/Reviews"] = {};
for (const name of ["learn/ReadingControls", "learning/DailyPractice", "learning/PlanLinks"]) {
  modules["@/components/" + name] = await compile("components/" + name + ".tsx");
}
const { Journey } = await compile("components/learning/Journey.tsx");
const { LearningPath } = await compile("components/learning/LearningPath.tsx");
const { ContinueStudy, GuidedJourneys } = await compile("components/learning/GuidedJourneys.tsx");
const { SuggestedReading } = modules["@/components/learning/DailyPractice"];
modules["./DailyPractice"] = modules["@/components/learning/DailyPractice"];
modules["@/components/study/DraftCount"] = { DraftCount: () => null };
const { PlanLink } = await compile("components/learning/PlanLink.tsx");
modules["@/lib/learning/short-questions"] = await loadModule("../lib/learning/short-questions.ts");
const { ReadingPlan } = await compile("components/learning/SevenDayPlan.tsx");

const render = (component, props) => renderToStaticMarkup(createElement(component, props)).replaceAll("&amp;", "&");
const nodes = element => Array.isArray(element) ? element.flatMap(nodes)
  : element?.props ? [element, ...nodes(element.props.children)] : [];
const overview = { tracks, readings: readingList, outside: outsidePaths };
const guides = { paths: guidedJourneys };
const today = { ...guides, compact: true };
const mark = (state, id) => updateReading(state, { kind: "completed", id, enabled: true });

test("six completed readings offer day seven before another path on both dashboards", () => {
  for (const track of planDays) {
    reading = { ready: true, state: { ...emptyLibrary, focus: track.id,
      completed: track.sessions.slice(0, 6).map(item => item.id) } };
    for (const compact of [true, false]) {
      const card = () => render(PlanLink, { ...overview, plans:planDays, compact });
      assert.match(card(), /6 of 7 complete/);
      assert.ok(card().includes(track.sessions[6].title));
      assert.match(card(), /href="\/learn\/plan\?resume=1#plan-day"/);
      assert.doesNotMatch(card(), /finished your focus|learn\/path\?continue/);
    }
    reading.state = mark(reading.state, track.sessions[6].id);
    const finished = render(PlanLink, { ...overview, plans:planDays });
    assert.ok(finished.includes("/learn/review?plan=" + track.id + "&days=7&week=1"));
    assert.ok(!finished.includes("Continue my plan"));
    reading.ready = false;
    assert.doesNotMatch(render(PlanLink, { ...overview, plans:planDays }), /7 of 7|Review my plan/);
  }
});

test("direct day links render the expected passage and review for every plan and length", () => {
  const { discipleshipPlans: plans } = modules["./paths"];
  reading = { ready: true, state: emptyLibrary };
  for (const plan of plans) for (const days of [7,14,30]) {
    for (const day of [1,days]) {
      const linked = {focus:plan.id,days,day};
      const html = render(ReadingPlan,{plans,linked,resume:false});
      assert.ok(html.includes('id="plan-day"'));
      assert.ok(html.includes("Day " + day + " of " + days));
      assert.ok(html.includes(plan.sessions[day-1].passage));
      assert.ok(html.includes("/learn/review?plan=" + plan.id + "&days=" + days + "&week=" + Math.ceil(day/7)));
      assert.equal(html.match(/aria-current="step"/g)?.length,1);
    }
  }
});

test("study shortcuts resolve every completion pattern to the first gap and only expose a public session URL", () => {
  assert.equal(groupStudies.length, studies.length);
  for (const path of groupStudies) for (let mask = 0; mask < 2 ** path.ids.length; mask++) {
    const completed = path.ids.filter((_, n) => mask & (1 << n));
    const next = path.ids.findIndex(id => !completed.includes(id)) + 1;
    reading = { ready: true, state: completed.reduce(mark, emptyLibrary) };
    const html = render(ContinueStudy, { paths: groupStudies });
    if (!completed.length || !next) {
      assert.equal(html, "");
      continue;
    }
    const url = new URL(html.match(/href="([^"]+)"/)[1], "https://example.test");
    assert.equal(url.pathname, "/community/studies");
    assert.equal(url.hash, "#study-session");
    assert.deepEqual([...url.searchParams], [["group", path.slug], ["session", String(next)]]);
    const result = studySelection(url.searchParams.get("group"), url.searchParams.get("session"));
    assert.equal(result.group.title, path.title);
    assert.equal(result.number, next);
    assert.ok(html.includes(path.title) && html.includes("Session " + next + " of " + path.ids.length));
  }
});

test("study shortcuts handle undo, ignore unrelated marks and hide stale recommendations on account errors", () => {
  const [older, recent] = groupStudies;
  const completed = [...older.ids.slice(0, 1), ...recent.ids, guidedJourneys[0].ids[0], readingList[0].id];
  const resume = () => render(ContinueStudy, { paths: groupStudies });
  reading = { ready: true, state: completed.reduce(mark, emptyLibrary) };
  assert.ok(resume().includes(older.title));
  reading.state = updateReading(reading.state, { kind: "completed", id: recent.ids[1], enabled: false });
  assert.ok(resume().includes(recent.title) && resume().includes("session=2"));
  reading.ready = false;
  reading.error = "Unable to load progress";
  assert.equal(resume(), "");
  reading = { ready: true, state: { ...emptyLibrary, completed: ["study:unknown:1", "study:mark:0", guidedJourneys[0].ids[0]] } };
  assert.equal(resume(), "");
});

test("the three guided journeys and My Day resume each of the 32 combinations of five stages", () => {
  for (const path of guidedJourneys) for (let mask = 0; mask < 32; mask++) {
    const completed = path.ids.filter((_, n) => mask & (1 << n));
    const next = path.ids.findIndex(id => !completed.includes(id)) + 1;
    reading = { ready: true, state: { ...emptyLibrary, completed } };
    const full = render(GuidedJourneys, guides);
    const compact = render(GuidedJourneys, today);
    const href = '/learn/journeys?journey=' + path.slug + '&stage=' + (next || 1) + '#journey-stage';
    assert.ok(full.includes(href));
    assert.ok(full.includes(path.title + " · </span>" + completed.length + " of 5 stages complete"));
    assert.equal((full.match(/Undo<span/g) ?? []).length, completed.length);
    assert.ok(compact.includes('href="/learn/journeys"'));
    assert.equal(compact.includes(href), Boolean(completed.length && next));
    if (completed.length && next) assert.ok(compact.includes("Resume at stage " + next));
  }
});

test("undo reopens the earliest gap, restores local focus, and My Day follows an unfinished journey", () => {
  const [peace, thanks] = guidedJourneys;
  const state = peace.ids.reduce(mark, mark(emptyLibrary, thanks.ids[0]));
  reading = { ready: true, state, toggleCompleted(id) {
    reading.state = updateReading(reading.state, { kind: "completed", id, enabled: false });
  } };
  assert.ok(render(GuidedJourneys, today).includes("journey=gratitude&stage=2"));
  const buttons = () => nodes(GuidedJourneys(guides)).filter(node => node.type === "button");
  let focused = false;
  const event = { currentTarget: { closest: () => ({ querySelector: () => ({ focus() { focused = true; } }) }) } };
  reading.busy = true;
  buttons()[1].props.onClick(event);
  assert.equal(reading.state, state);
  reading.busy = false;
  buttons()[1].props.onClick(event);
  assert.equal(focused, true);
  assert.equal(reading.state.completed.includes(peace.ids[1]), false);
  assert.ok(render(GuidedJourneys, today).includes("journey=peace&stage=2"));
  reading.ready = false;
  for (const props of [today, guides]) assert.doesNotMatch(render(GuidedJourneys, props), /stages complete|Resume at|Undo/);
});

test("radio choices lead directly to the right path, preserving pace and preventing navigation during a write", () => {
  const prefs = { minutes: 20, setting: "family" };
  pathPreview.update({ prefs, focus: "prayer", reading: "devotion:old" });
  reading = { ready: true, state: emptyLibrary, setFocus(value) {
    reading.state = updateReading(reading.state, { kind: "focus", value });
  } };
  const radios = nodes(Journey(overview)).filter(node => node.type === "input");
  assert.deepEqual(radios.map(node => node.props.value), tracks.map(track => track.id));
  assert.ok(radios.every(node => node.props.type === "radio" && node.props.name === "journey-focus"));
  radios[3].props.onChange();
  assert.deepEqual(pathPreview.read(), { prefs });
  const html = render(Journey, overview);
  assert.match(html, /value="service" checked=""|checked="" value="service"/);
  assert.match(html.slice(html.indexOf("</fieldset>")), /^[^<]*(?:(?!<button|<input|<a ).)*<a [^>]*href="\/learn\/path\?continue=1#path-name"/s);
  const target = () => {
    const suggestion = nodes(SuggestedReading(overview)).find(node => typeof node.type === "function");
    return nodes(suggestion.type(suggestion.props)).find(node => node.props.href === "/learn/path?continue=1#path-name");
  };
  let prevented = false;
  reading.busy = true;
  target().props.onNavigate({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.deepEqual(pathPreview.read(), { prefs });
  reading.busy = false;
  target().props.onNavigate({});
  assert.deepEqual(pathPreview.read(), { prefs, focus: "service", reading: tracks[3].sessions[0].id });
});

test("a fresh recommendation URL resolves the same saved passage after finishing any focus, without a preview", () => {
  pathPreview.reset();
  const { paths } = modules["./paths"];
  for (const focus of tracks) {
    const target = tracks.find(track => track !== focus).sessions[3];
    reading = { ready: true, state: {
      ...emptyLibrary, focus: focus.id, completed: focus.sessions.map(item => item.id), saved: [target.id],
    } };
    const dashboard = render(SuggestedReading, { ...overview, compact: true });
    const href = dashboard.match(/href="([^"]+)"/)[1];
    assert.equal(href, "/learn/path?continue=1#path-name");
    assert.ok(dashboard.includes(target.title));
    const next = render(LearningPath, { paths, continueReading: true });
    assert.ok(next.includes(">" + target.title + "</h3>"));
    assert.ok(next.includes("Reading 4 · "));
    assert.ok(next.includes('id="path-name"'));
    assert.ok(render(LearningPath, { paths }).includes(">" + focus.sessions[0].title + "</h3>"));
    assert.equal(pathPreview.read(), null);
  }
});

test("continuation waits for the current account and offers retry before suggesting a passage", () => {
  const { paths } = modules["./paths"];
  const props = { paths, continueReading: true };
  reading = { ready: false, state: { ...emptyLibrary, focus: "hope" }, scope: "account" };
  assert.match(render(LearningPath, props), /Loading library/);
  reading.error = "Unable to load progress";
  const failed = render(LearningPath, props);
  assert.match(failed, /Reload library/);
  assert.doesNotMatch(failed, /Through the valley|An afternoon with Jesus/);
  reading = { ready: true, state: emptyLibrary };
  assert.match(render(LearningPath, props), /An afternoon with Jesus/);
});

test("all six saved readings beyond the paths remain available even after completing all 24 focus readings", () => {
  assert.deepEqual(outsidePaths.map(item => item.day), [16, 17, 18, 19, 20, 24]);
  const completed = tracks.flatMap(path => path.sessions.map(item => item.id));
  for (const item of outsidePaths) {
    reading = { ready: true, state: { ...emptyLibrary, completed, saved: [item.id] } };
    const renderDay = () => render(SuggestedReading, { ...overview, compact: true });
    assert.ok(renderDay().includes(item.plans[0].href));
    assert.ok(renderDay().includes(item.title));
    reading.ready = false;
    assert.ok(!renderDay().includes(item.title));
    reading.ready = true;
    reading.state = mark(reading.state, item.id);
    assert.ok(!renderDay().includes(item.title));
  }
});

test("saved and completed devotional lists contain direct links to each matching plan and passage", () => {
  const [first, second] = readingList;
  reading = { ready: true, state: { ...emptyLibrary, completed: [second.id], saved: [first.id, second.id] } };
  const html = render(Journey, overview);
  assert.ok(html.includes("Saved for later · 1") && html.includes("Completed devotionals · 1"));
  for (const item of [first, second]) {
    for (const plan of item.plans) assert.ok(html.includes(plan.href));
    assert.ok(html.includes("/explore?passage=" + modules["@/lib/study/pairs"].passageKey(item.passage) + "#understanding"));
  }
});

test("My library keeps removal and undo alongside the same two choices for a shared devotional", async () => {
  // Isolate the reading lists from the unrelated community and achievement panels.
  const omit = () => null;
  Object.assign(modules, {
    "@/components/courses/ResumeCourse": { ResumeCourse: omit },
    "@/components/learn/WeekProgress": { NextActivity: omit, WeekLibrary: omit },
    "@/components/posts/Bookmarks": { SavedPosts: omit },
    "@/components/learn/Achievements": { AchievementSummary: omit, StudyLibrary: omit },
    "@/components/community/OutreachLibrary": { OutreachLibrary: omit },
    "@/components/learn/JourneyLibrary": { JourneyLibrary: omit },
    "@/components/community/GroupPreferences": { SavedEvents: omit },
    "@/components/learn/PracticeControls": { LibraryPractice: omit },
    "@/components/learn/LearnUnavailable": { LearnUnavailable: omit },
  });
  const { ReadingLibrary } = await compile("components/learn/ReadingLibrary.tsx");
  const { returnPaths } = modules["@/lib/learn/week-links"];
  const item = readingList[0];
  reading = { ready: true, scope: "guest", state: { ...emptyLibrary, saved: [item.id], completed: [item.id] } };
  const html = render(ReadingLibrary, { returnPaths, items: [item], paths: [], edited: [] });
  for (const plan of item.plans) assert.equal(html.split(plan.href).length - 1, 2);
  assert.ok(html.includes(item.title + " from saved readings"));
  assert.ok(html.includes("completion of " + item.title));
});

modules["./chapter-practice"] = await loadModule("../lib/learning/chapter-practice.ts");
for (const name of ["checks", "translated-checks"]) {
  modules["@/lib/explore/" + name] = await loadModule("../lib/explore/" + name + ".ts");
}
const { chapters } = await compile("lib/learning/chapter-library.ts");
const { acceptsWord, revisionPool, nextRevision, startRound, revisit } = modules["./chapter-practice"];

test("all 30 readings have six complete quizzes and recover the exact WEB focus text", () => {
  assert.equal(new Set(chapters.map(c => c.key)).size, 30);
  for (const plan of planDays) {
    assert.deepEqual(plan.sessions.map(s => s.id).sort(), chapters.map(c => c.id).sort());
  }
  for (const c of chapters) {
    const verse = n => c.lines.find(line => line.number === n)?.text;
    assert.equal(c.recall.gap.replace("_____", c.recall.word), verse(c.focus), c.chapter);
    assert.ok(verse(c.trace) && verse(c.evidence) && c.numbers.includes(c.trace));
    assert.notEqual(c.trace, c.focus);
    assert.equal(new Set(c.numbers).size, 3);
    for (const lang of ["en", "es", "pt", "fr", "ar", "sw"]) {
      const { choices, question, explanation } = c.check[lang];
      assert.equal(new Set(choices).size, 3);
      assert.ok(question && explanation && choices[c.correct], c.chapter + " " + lang);
    }
    assert.ok(acceptsWord(c.recall.word, "  “" + c.recall.word.toUpperCase() + ".” "));
    assert.ok(!acceptsWord(c.recall.word, c.recall.word + "x"));
  }
});

test("personal practice cycles through known readings without altering marks and retries only misses", () => {
  const [a,b,c,d] = chapters.map(item => item.id);
  const state = { saved: [a, "legacy", b], completed: [b, "quiz:old", c, d] };
  const before = structuredClone(state);
  const pool = revisionPool(chapters, state);
  assert.deepEqual(pool, [a,b,c,d]);
  assert.deepEqual(nextRevision([], 0), []);
  assert.deepEqual(nextRevision(pool, 3), [d,a,b]);
  const practice = startRound(pool, true);
  assert.deepEqual(practice.tasks.map(task => task.id), [a,b,c,a,b,c]);
  assert.deepEqual(startRound([a]).tasks.map(task => task.kind), ["understand", "locate", "recall"]);
  assert.deepEqual(revisit({ ...practice, answers: [true,false,true,false] }),
    { tasks: [practice.tasks[1], practice.tasks[3]], answers: [] });
  assert.deepEqual(state, before);
});

test("both dashboards link exact days, saved gaps, review and next uncompleted journey", () => {
  const { afterPlan } = modules["@/lib/learning/dashboard"];
  for (const plan of planDays) {
    const ids = plan.sessions.map(s => s.id);
    reading = { ready: true, state: { ...emptyLibrary, focus: plan.id, saved:[ids[4]], completed:[ids[1]] } };
    for (const compact of [false,true]) {
      const html = render(PlanLink, { ...overview, journeys: guidedJourneys, plans:planDays, compact });
      assert.ok(html.includes("Saved for later · Day 5"));
      assert.ok(html.includes("/learn/plan?plan=" + plan.id + "&days=7&day=5#plan-day"));
      assert.ok(html.includes("&week=1&day=7") && html.includes("Revise my readings"));
      assert.ok(html.includes("/study-tools#sheet") && html.includes("/learn/quiz"));
    }
    for (const count of [7,14,29]) {
      const next = afterPlan(plan, 7, ids.slice(0,count), guidedJourneys);
      assert.deepEqual(next.href.query, { plan:plan.id, days:count < 14 ? 14 : 30, day:count+1 });
    }
    const next = afterPlan(plan, 30, ids, guidedJourneys).href.query;
    const marks = [...ids, "journey:" + next.journey + ":1"];
    assert.equal(afterPlan(plan, 30, marks, guidedJourneys).href.query.stage, 2);
    assert.equal(afterPlan(plan, 30, [...ids, ...guidedJourneys.flatMap(j => j.ids)], guidedJourneys), null);
  }
});
