import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { act, createElement, StrictMode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { loadModule } from "./load-module.mjs";

const require = createRequire(import.meta.url);
const library = await loadModule("../lib/learn/library.ts");
const { emptyLibrary } = library;
const preview = await loadModule("../lib/learning/preview.ts");
const version = (focus, revision = 1) => ({ state: { ...emptyLibrary, focus }, revision });

// Load the actual client component with explicit in-memory service replacements.
async function component(path, replacements) {
  const source = await readFile(new URL("../components/" + path + ".tsx", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022,
  } });
  const exports = {};
  const resolve = name => replacements[name] ?? require(name);
  new Function("exports", "require", outputText)(exports, resolve);
  return exports;
}

// The provider renders a single wrapper and the probe renders no DOM. Let React
// run effects and cleanup in StrictMode, controlling only the host and timers.
function mockBrowser(t) {
  const timers = new Set();
  const window = new EventTarget();
  const document = new EventTarget();
  class Host extends EventTarget {
    constructor(name) {
      super();
      this.nodeType = 1;
      this.nodeName = this.tagName = name.toUpperCase();
      this.namespaceURI = "http://www.w3.org/1999/xhtml";
      this.style = {};
      this.ownerDocument = document;
    }
    setAttribute(name, value) { this[name] = value; }
    removeAttribute(name) { delete this[name]; }
    appendChild(child) { child.parentNode = this; }
    removeChild(child) { child.parentNode = null; }
  }
  Object.assign(document, { nodeType: 9, defaultView: window, visibilityState: "visible",
    createElement: name => new Host(name), documentElement: new Host("html"), body: new Host("body") });
  document.activeElement = document.body;
  Object.assign(window, { document, HTMLIFrameElement: class {},
    setTimeout(task) { timers.add(task); return task; }, clearTimeout(task) { timers.delete(task); } });
  Object.assign(globalThis, { document, window, IS_REACT_ACT_ENVIRONMENT: true });
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });
  return {
    window, document,
    tick: () => act(async () => { for (const task of [...timers]) { timers.delete(task); task(); } }),
  };
}

test("StrictMode isolates auth changes, late reads and uncertain saves, including a batched A → B → A", async t => {
  const browser = mockBrowser(t);
  const { createRoot } = require("react-dom/client");
  const guest = { ...emptyLibrary, completed: ["lesson:gospel"] };
  browser.window.localStorage = { getItem: () => JSON.stringify(guest) };
  const reads = [], writes = [], subscriptions = new Set();
  const auth = {
    onAuthStateChange(callback) {
      subscriptions.add(callback);
      return { data: { subscription: { unsubscribe: () => subscriptions.delete(callback) } } };
    },
  };
  function delay(queue, owner) {
    return new Promise((resolve, reject) => queue.push({ owner, resolve, reject }));
  }
  const { ReadingProvider, useReading } = await component("learn/ReadingProvider", {
    "@/lib/supabase/client": { createClient: () => ({ auth }) },
    "@/lib/learning/preview": preview,
    "@/lib/learn/library": library,
    "@/lib/learn/account-library": {
      initialVersion: { state: emptyLibrary, revision: 0 },
      readAccountLibrary: (_, owner) => delay(reads, owner),
      changeAccountLibrary: (_, owner) => delay(writes, owner),
    },
  });
  let reading;
  function Probe() { reading = useReading(); return null; }
  function user(id) {
    assert.equal(subscriptions.size, 1);
    for (const notify of subscriptions) notify(id ? "SIGNED_IN" : "SIGNED_OUT", id ? { user: { id } } : null);
  }
  async function switchTo(id) { await act(() => user(id)); await browser.tick(); }
  function unavailable() {
    assert.equal(reading.ready, false);
    assert.deepEqual(reading.state, emptyLibrary);
  }
  const root = createRoot(browser.document.createElement("div"));
  try {
    await act(() => root.render(createElement(StrictMode, null, createElement(ReadingProvider, null, createElement(Probe)))));
    unavailable();
    await switchTo(null);
    assert.deepEqual(reading.state, guest);
    await switchTo("b");
    const lateRead = reads.at(-1);
    assert.equal(lateRead.owner, "b");
    await switchTo("a");
    unavailable();
    assert.equal(reads.at(-1).owner, "a");
    await act(async () => reads.at(-1).reject(Error("offline")));
    assert.match(reading.error, /could not be loaded/);
    unavailable();
    await act(() => reading.retry());
    await act(async () => reads.at(-1).resolve(version("service")));
    await act(async () => lateRead.resolve(version("prayer")));
    assert.equal(reading.state.focus, "service");
    assert.equal(reading.error, "");

    await act(() => { browser.document.dispatchEvent(new Event("visibilitychange")); });
    const lateRefresh = reads.at(-1);
    await act(() => reading.setFocus("hope"));
    await act(async () => writes.at(-1).resolve(version("hope", 2)));
    await act(async () => lateRefresh.resolve(version("service")));
    assert.equal(reading.state.focus, "hope");
    await act(() => reading.setFocus("prayer"));
    await act(async () => writes.at(-1).reject(Error("no acknowledgement")));
    unavailable();
    const attempts = writes.length;
    await act(() => reading.setFocus("service"));
    assert.equal(writes.length, attempts);
    await act(() => reading.retry());
    await act(async () => reads.at(-1).resolve(version("prayer", 3)));
    assert.equal(reading.state.focus, "prayer");

    await act(() => reading.setFocus("hope"));
    await act(async () => writes.at(-1).resolve(null));
    assert.equal(reading.busy, true);
    await act(async () => reads.at(-1).resolve(version("service", 4)));
    assert.equal(reading.state.focus, "service");
    assert.match(reading.error, /another device/);
    assert.equal(reading.busy, false);

    const firstSession = reading;
    preview.pathPreview.update({ focus: "prayer" });
    await act(() => reading.setFocus("hope"));
    const lateWrite = writes.at(-1);
    await act(() => { user("b"); user("a"); });
    await browser.tick();
    unavailable();
    assert.equal(preview.pathPreview.read(), null);
    await act(async () => reads.at(-1).resolve(version("explore", 6)));
    await act(async () => lateWrite.resolve(version("hope", 5)));
    assert.equal(reading.state.focus, "explore");
    assert.equal(reading.busy, false);
    await act(() => firstSession.setFocus("prayer"));
    assert.equal(writes.at(-1), lateWrite);
    await act(() => reading.setFocus("hope"));
    await switchTo(null);
    await act(async () => writes.at(-1).resolve(version("hope", 7)));
    assert.deepEqual(reading.state, guest);
  } finally {
    await act(() => root.unmount());
    assert.equal(subscriptions.size, 0);
  }
});

test("the dashboard replaces stale recommendations with a reload action and preserves saved context in compact mode", async () => {
  let reading = { ready: false, state: version("prayer").state, scope: "account", error: "Could not load your library" };
  const replacements = {
    "@/components/learn/ReadingProvider": { useReading: () => reading },
    "@/lib/learn/return": await loadModule("../lib/learn/return.ts"),
    "@/lib/learning/dashboard": await loadModule("../lib/learning/dashboard.ts"),
    "@/lib/learning/preview": preview,
  };
  replacements["@/components/learn/ReadingControls"] = await component("learn/ReadingControls", replacements);
  const { SuggestedReading } = await component("learning/DailyPractice", replacements);
  const tracks = [{ id: "prayer", label: "Prayer", sessions: [{ id: "devotion:one", title: "Test reading", passage: "Luke 11" }] }];
  const render = compact => renderToStaticMarkup(createElement(SuggestedReading, { tracks, compact }));
  assert.match(render(true), /Reload library/);
  assert.doesNotMatch(render(true), /Test reading|Finding your next reading/);
  reading = { ...reading, ready: true, error: "" };
  assert.match(render(true), /Test reading/);
  assert.doesNotMatch(render(true), /Deeper Bible courses|next unfinished/);
  assert.match(render(false), /Deeper Bible courses/);
  reading = { ...reading, state: { ...reading.state, saved: ["devotion:one"] } };
  assert.match(render(true), /You saved this reading/);
});
