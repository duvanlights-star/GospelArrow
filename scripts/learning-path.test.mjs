import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
import { loadModule, moduleUrl } from "./load-module.mjs";

const data = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const web = JSON.parse(data);
const devotions = await moduleUrl("../lib/learn/devotions.ts");
const { readingPlans } = await import(devotions);
const focus = await moduleUrl("../lib/learn/guidance.ts");
const { readingFocuses } = await import(focus);
const { paths, sevenDayPlans, discipleshipPlans } = await loadModule("../lib/learning/paths.ts", {
  "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
  "@/lib/learn/guidance": focus,
  "@/lib/learn/devotions": devotions,
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + data).toString("base64"),
  }),
});
const planTools = await loadModule("../lib/learning/plan.ts");
const { progress, planText, parsePreferences, settings, planProgress, planLengths, parsePlanLink, planWindow, planReviewLink, planLocation } = planTools;

test("all twelve plan choices retain the original week and lead to the right review on every day", async () => {
  const { shortQuestions } = await loadModule("../lib/learning/short-questions.ts");
  const full = readingPlans.find(p => p.slug === "follow-jesus");
  assert.deepEqual(planLengths, [7, 14, 30]);
  assert.equal(discipleshipPlans.length, 4);
  const routes = new Set();
  for (const [i, plan] of discipleshipPlans.entries()) {
    const ids = plan.sessions.map(item => item.id);
    assert.equal(new Set(ids).size, 30);
    assert.equal(ids.length, 30);
    assert.deepEqual(ids.slice(0,7), sevenDayPlans[i].sessions.map(item => item.id));
    assert.equal(new Set(plan.sessions.slice(0,28).map(item => item.focus)).size, 4);
    for (const item of plan.sessions) {
      const source = full.days[item.day - 1];
      assert.equal(item.id, "devotion:" + source.slug);
      assert.deepEqual(item.lines, web[item.passage]);
      assert.ok(web[item.companion]?.length);
      assert.equal(item.prayer, source.prayer);
      assert.equal(item.action, source.action);
      assert.match(shortQuestions[item.id], /\?/);
    }
    for (const days of planLengths) {
      const selected = ids.slice(0, days);
      for (let n = 0; n < days; n++) {
        const { week, start, end, count } = planWindow(days, n);
        assert.ok(start <= n && n < end && end <= days && week < count);
        assert.equal(end - start, n >= 28 ? 2 : 7);
        const link = planReviewLink(plan.id, days, n);
        routes.add(link);
        assert.equal(link, "/learn/review?plan=" + plan.id + "&days=" + days + "&week=" + (week + 1) + "&day=" + (n + 1));
        assert.deepEqual(parsePlanLink({plan:plan.id,days:String(days),day:String(n+1)}), {focus:plan.id,days,day:n+1});
        const gap = selected.filter((_, j) => j !== n);
        assert.equal(planProgress(selected, gap).next, n);
      }
      assert.equal(planProgress(selected, selected).next, -1);
    }
  }
  assert.equal(routes.size, 204);
});

test("invalid or duplicate plan links never become selections", () => {
  assert.equal(parsePlanLink({}), null);
  const base = {plan:"hope", days:"14", day:"1"};
  for (const change of [{day:"0"},{day:"-1"},{day:"15"},{day:["2"]},{plan:"constructor"},
    {plan:["service"]},{days:"7.0"},{days:["14","14"]},{day:"1x"},{plan:undefined},{days:undefined}]) {
    assert.equal(parsePlanLink({...base,...change}), false);
  }
  const search = text => planLocation(new URLSearchParams(text));
  assert.deepEqual(search("resume=1"), { linked: null, resume: true });
  assert.deepEqual(search("resume=1&resume=1"), { linked: null, resume: false });
  const valid = "plan=hope&days=14&day=14";
  assert.deepEqual(search(valid + "&resume=1"), { linked: { focus: "hope", days: 14, day: 14 }, resume: false });
  for (const duplicate of ["day=14", "days=7", "plan=hope"]) {
    assert.deepEqual(search(valid + "&" + duplicate), { linked: false, resume: false });
  }
});

test("week changes wait for Open week and restore the chosen reading after a review without stealing focus", async () => {
  const source = await readFile(new URL("../components/learning/SevenDayPlan.tsx", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022,
  } });
  const location = new URL("https://example.invalid/learn/plan?plan=hope&days=30&day=1#plan-day");
  let search = new URLSearchParams(location.search);
  const window = new EventTarget();
  window.history = { replaceState(_state, _title, url) { location.href = new URL(url, location).href; } };
  const frames = new Set(), focused = [], scrolled = [];
  const flush = () => { for (const run of frames) { frames.delete(run); run(); } };
  const reading = { ready: false, state: { completed: [], focus: "prayer" } };
  const { pathPreview } = await loadModule("../lib/learning/preview.ts");
  const jsx = (type, props) => ({ type, props });
  const modules = {
    "next/link": { __esModule: true, default: "a" }, "next/navigation": { useSearchParams: () => search },
    "react/jsx-runtime": { jsx, jsxs: jsx }, "@/components/learn/ReadingProvider": { useReading: () => reading },
    "@/components/learn/ReadingControls": { ReadingStatus: "status" }, "@/lib/learning/preview": { pathPreview },
    "@/lib/learning/plan": planTools, "@/lib/study/pairs": await loadModule("../lib/study/pairs.ts"),
    "@/lib/learning/short-questions": await loadModule("../lib/learning/short-questions.ts"),
  };
  // Simulate Next's deferred search update separately from synchronous history
  // changes. Run real selection, event, effect cleanup and frame callbacks.
  let cursor = 0, hooks = [], pending = [];
  modules.react = {
    useSyncExternalStore: (_subscribe, read) => read(),
    useRef(initial) { return hooks[cursor++] ??= { current: initial }; },
    useState(initial) {
      const key = cursor++;
      hooks[key] ??= initial;
      return [hooks[key], value => { hooks[key] = typeof value === "function" ? value(hooks[key]) : value; }];
    },
    useEffect(effect, deps) {
      const key = cursor++;
      if (hooks[key] && deps.every((item, i) => item === hooks[key].deps[i])) return;
      pending.push(() => { hooks[key]?.cleanup?.(); hooks[key] = { deps, cleanup: effect() }; });
    },
  };
  const exports = {};
  new Function("exports", "require", "window", "location", "requestAnimationFrame", "cancelAnimationFrame", outputText)(
    exports, name => modules[name], window, location, run => { frames.add(run); return run; }, run => frames.delete(run),
  );
  const flatten = node => Array.isArray(node) ? node.flatMap(flatten) : node?.props ? [node, ...flatten(node.props.children)] : [];
  function render() {
    cursor = 0;
    const route = flatten(exports.PlanRoute({ plans: discipleshipPlans })).find(node => node.type === exports.ReadingPlan);
    const nodes = flatten(route.type(route.props));
    const currentDay = nodes.find(node => node.props["aria-current"] === "step")?.props["aria-label"];
    const title = nodes.find(node => node.props.id === "plan-day");
    if (title) title.props.ref.current = {
      focus: () => focused.push(currentDay), scrollIntoView: () => scrolled.push(currentDay),
    };
    for (const run of pending) run();
    pending = [];
    return nodes;
  }
  function leave() {
    for (const hook of hooks) hook.cleanup?.();
    hooks = [];
  }
  const restore = () => { search = new URLSearchParams(location.search); return render(); };
  render();
  window.dispatchEvent(new Event("keydown"));
  reading.ready = true;
  const nodes = render();
  flush();
  assert.deepEqual(focused, [], "typing before the library arrives cancels late focus");
  const select = nodes.find(node => node.type === "select" && node.props.ref).props;
  select.ref.current = { value: "4" };
  select.onChange?.({ target: select.ref.current });
  flush();
  assert.equal(location.searchParams.get("day"), "1");
  assert.equal(focused.length, 0);
  nodes.find(node => node.props.children === "Open week").props.onClick();
  assert.equal(location.search, "?plan=hope&days=30&day=29");
  render();
  flush();
  assert.equal(focused.length, 0, "the heading still belongs to the old route");
  const week = restore();
  flush();
  assert.match(focused.at(-1), /^Day 29,/);
  week.find(node => node.props["aria-label"]?.startsWith("Day 30,")).props.onClick();
  const final = restore();
  flush();
  assert.match(focused.at(-1), /^Day 30,/);
  assert.equal(location.search + location.hash, "?plan=hope&days=30&day=30#plan-day");
  assert.ok(final.some(node => node.props.href === "/learn/review?plan=hope&days=30&week=5&day=30"));
  assert.deepEqual(final.find(node => node.props.href?.pathname === "/learn/quiz").props.href.query,
    { plan: "hope", days: 30, day: 30 });
  leave();
  pathPreview.reset();
  const back = restore();
  flush();
  assert.equal(back.find(node => node.props["aria-current"] === "step").props["aria-label"], focused.at(-1));
  assert.match(focused[2], /^Day 30,/);
  assert.deepEqual(scrolled, focused);
  leave();
  restore();
  window.dispatchEvent(new Event("wheel"));
  flush();
  assert.equal(focused.length, 3, "scrolling cancels a queued focus");
  leave();
});

test("the four seven-day plans preserve reading IDs and add a distinct closing study, prayer and review", () => {
  const follow = readingPlans.find(plan => plan.slug === "follow-jesus");
  assert.deepEqual(sevenDayPlans.map(plan => plan.id), readingFocuses.map(item => item.id));
  const allIds = new Set();
  for (const [index, plan] of sevenDayPlans.entries()) {
    assert.equal(plan.sessions.length, 7);
    assert.match(plan.review, /\?/);
    assert.deepEqual(plan.sessions.slice(0, 6).map(item => item.id), paths[index].sessions.map(item => item.id));
    for (const session of plan.sessions) {
      const source = follow.days[session.day - 1];
      assert.equal(session.id, "devotion:" + source.slug);
      assert.deepEqual(session.lines, web[source.passage]);
      assert.ok(web[session.companion]?.length);
      assert.equal(session.prayer, source.prayer);
      assert.equal(session.reflection, source.reflection);
      assert.equal(session.action, source.action);
      assert.match(session.question, /\?/);
      allIds.add(session.id);
    }
  }
  assert.equal(allIds.size, 28);
});

test("seven-day plans resume the first gap and reopen undone readings for all 512 progress combinations", () => {
  for (const plan of sevenDayPlans) {
    const ids = plan.sessions.map(item => item.id);
    for (let mask = 0; mask < 128; mask++) {
      const completed = ids.filter((_, i) => mask & (1 << i));
      const progress = planProgress(ids, [...completed, ...completed, "unrelated"]);
      assert.equal(progress.done, completed.length);
      assert.equal(progress.next, ids.findIndex(id => !completed.includes(id)));
      assert.deepEqual(progress.marks, ids.map(id => completed.includes(id)));
      if (completed.length) {
        assert.equal(planProgress(ids, completed.slice(1)).done, completed.length - 1);
      }
    }
  }
});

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
