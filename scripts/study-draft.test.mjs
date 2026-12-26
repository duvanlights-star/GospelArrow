import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
import { loadModule, moduleUrl } from "./load-module.mjs";

const draft = await loadModule("../lib/study/draft.ts");
const { encodeSheet, draftKey, noteLimit, readDraft, resolveSheet, writeDraft } = draft;
const labels = await moduleUrl("../lib/study/labels.ts");
const { draftLabels } = await loadModule("../lib/study/draft-labels.ts", { "./labels": labels });
const { deskLabels } = await loadModule("../lib/study/desk-labels.ts", { "./labels": labels });
const { localeIds } = await loadModule("../lib/gospel/languages.ts");
const { studySheet } = await loadModule("../lib/study/sheet.ts", { "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts") });
const web = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const { library, concordance } = await loadModule("../lib/study/readings.ts", {
  "./pairs": await moduleUrl("../lib/study/pairs.ts"),
  "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + web).toString("base64"),
});
const source = library.find(passage => passage.reference === "John 20:11–18");
const entries = source.verses.slice(1, 3).reverse().map(verse => ({ ...verse, passage: source.reference }));
const note = "  Private example\nسؤال  ";
const raw = encodeSheet(entries, note);

test("the browser copy contains only typed notes and ordered references, retaining the selected overlapping passage", () => {
  assert.equal(encodeSheet([], "   "), null);
  assert.deepEqual(JSON.parse(raw), { verses: entries.map(({ reference, passage }) => ({ reference, passage })), notes: note });
  assert.deepEqual(resolveSheet(raw, library), { entries, notes: note });
  const all = concordance.map(({ verse, passage }) => ({ ...verse, passage: passage.reference }));
  assert.deepEqual(resolveSheet(encodeSheet(all, ""), library), { entries: all, notes: "" });
  const modified = JSON.parse(raw);
  modified.verses[0].text = "Injected quotation";
  assert.deepEqual(resolveSheet(JSON.stringify(modified), library), { entries, notes: note });
});

test("invalid references, duplicates and damaged drafts never restore a partial or forged sheet", () => {
  const [a, b] = JSON.parse(raw).verses;
  for (const verses of [[null], [a, a], [a, { ...b, passage: "Micah 6:6–8" }], [a, { ...b, reference: "Unknown" }], "__proto__"]) {
    assert.equal(resolveSheet(JSON.stringify({ verses, notes: note }), library), null);
  }
  for (const value of ["", "null", "{", "{}", JSON.stringify({ verses: [], notes: "x".repeat(noteLimit + 1) })]) {
    assert.equal(resolveSheet(value, library), null);
  }
});

function browserFixture(value = null) {
  const writes = [];
  const browser = new EventTarget();
  browser.localStorage = {
    getItem(key) { assert.equal(key, draftKey); return value; },
    setItem(key, item) {
      assert.equal(key, draftKey);
      if (browser.full) throw new Error("Quota");
      writes.push(item);
      value = item;
    },
    removeItem(key) { assert.equal(key, draftKey); writes.push(null); value = null; },
  };
  browser.confirm = () => browser.approved === true;
  return { browser, writes };
}

test("blocked storage, stale overwrite or removal, and quota failures preserve the previous draft", () => {
  const { browser, writes } = browserFixture(raw);
  assert.equal(writeDraft(browser, null, "another"), "conflict");
  assert.equal(writeDraft(browser, "outdated", null), "conflict");
  browser.full = true;
  assert.equal(writeDraft(browser, raw, "another"), "failed");
  assert.equal(readDraft(browser), raw);
  assert.deepEqual(writes, []);
  const blocked = { get localStorage() { throw new Error("Blocked"); } };
  assert.equal(readDraft(blocked), false);
  assert.equal(writeDraft(blocked, null, raw), "failed");
});

// Exercise the real component with isolated hooks and an in-memory browser.
// No real browser storage, user session, file download or network is involved.
const input = await readFile(new URL("../components/study/StudyDraft.tsx", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(input, { compilerOptions: {
  jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
} });
const factory = new Function("exports", "require", "window", "document", outputText);
function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree?.props) return [];
  return [tree, ...nodes(tree.props.children)];
}
function fixture(initial = null, locale = "en") {
  const { browser, writes } = browserFixture(initial);
  const files = [], slots = [], focus = [];
  const jsx = (type, props) => ({ type, props });
  const sheet = { entries: [], notes: "", replace(entries, notes) { sheet.entries = entries; sheet.notes = notes; } };
  let cursor, effect, cleanup, tree;
  const guard = () => {};
  const modules = {
    react: {
      useState(value) {
        const index = cursor++;
        if (!(index in slots)) slots[index] = value;
        return [slots[index], next => { slots[index] = next; }];
      },
      useEffectEvent: fn => fn,
      useEffect: fn => { effect = fn; },
      useSyncExternalStore: (_, snapshot) => snapshot(),
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "@/components/learning/DraftGuard": { DraftGuard: guard },
    "@/lib/study/draft": { ...draft, downloadSheet: text => { files.push(text); return !browser.downloadBlocked; } },
    "@/lib/study/desk-labels": { deskLabels }, "@/lib/study/draft-labels": { draftLabels },
    "@/lib/study/sheet": { studySheet }, "./StudyLanguage": { useGuideLanguage: () => [locale] },
    "@/lib/study/readings": { library },
  };
  const exports = {};
  factory(exports, key => modules[key], browser, { getElementById: id => ({ focus() { focus.push(id); } }) });
  const render = () => {
    cursor = 0;
    tree = nodes(exports.StudyDraft(sheet));
    return tree.find(node => node.type === guard)?.props;
  };
  const click = label => {
    render();
    const button = tree.find(node => node.type === "button" && node.props.children === label);
    assert.ok(button && !button.props.disabled, label);
    button.props.onClick();
  };
  const restore = async () => {
    render();
    cleanup?.();
    cleanup = effect();
    await new Promise(resolve => setImmediate(resolve));
    return render();
  };
  return { render, click, restore, browser, files, sheet, writes, focus };
}
const t = draftLabels("en");

test("notes or verses alone protect navigation, download keeps the guard, and leaving only clears open work", () => {
  for (const locale of localeIds) {
    const f = fixture(raw, locale);
    const copy = draftLabels(locale);
    assert.equal(f.render(), undefined);
    assert.equal(f.sheet.notes, "");
    f.sheet.entries = entries;
    assert.equal(f.render().warning.title, copy.warning.title);
    f.sheet.entries = [];
    f.sheet.notes = note;
    f.render().download();
    assert.ok(f.files[0].includes(note.trim()));
    assert.ok(f.render());
    f.browser.downloadBlocked = true;
    f.render().download();
    assert.equal(f.render().error, true);
    f.render().clear();
    assert.equal(f.render(), undefined);
    assert.equal(readDraft(f.browser), raw);
    assert.deepEqual(f.writes, []);
  }
});

test("saving is opt-in, later edits restore the warning and replacement or removal requires confirmation", () => {
  const f = fixture();
  f.sheet.replace(entries, note);
  assert.ok(f.render());
  assert.deepEqual(f.writes, []);
  f.click(t.save);
  assert.deepEqual(f.writes, [raw]);
  assert.equal(f.render(), undefined);
  f.sheet.notes = "new words";
  assert.ok(f.render());
  f.click(t.save);
  f.click(t.remove);
  assert.deepEqual(f.writes, [raw]);
  f.browser.approved = true;
  f.browser.full = true;
  f.click(t.save);
  assert.ok(f.render());
  assert.equal(readDraft(f.browser), raw);
  f.browser.full = false;
  f.click(t.save);
  assert.equal(f.render(), undefined);
  f.click(t.remove);
  assert.equal(readDraft(f.browser), null);
  assert.equal(f.sheet.notes, "new words");
  assert.ok(f.render());
});

test("a saved draft stays hidden until requested and restore requires consent over an edited sheet", async () => {
  const f = fixture(raw);
  assert.equal(f.render(), undefined);
  assert.deepEqual(f.sheet.entries, []);
  assert.equal(f.sheet.notes, "");
  f.sheet.notes = "live notes";
  f.click(t.restore);
  assert.ok(await f.restore());
  assert.equal(f.sheet.notes, "live notes");
  f.browser.approved = true;
  f.click(t.restore);
  assert.equal(await f.restore(), undefined);
  assert.deepEqual(f.sheet.entries, entries);
  assert.deepEqual(f.focus, ["sheet"]);
  assert.equal(f.sheet.notes, note);
  assert.deepEqual(f.writes, []);
});

test("late restores never replace unsaved changes or silently fetch a different draft", async () => {
  for (const mode of ["edited", "another tab", "damaged"]) {
    const f = fixture(mode === "damaged" ? "{" : raw);
    f.browser.approved = true;
    f.sheet.notes = "live notes";
    f.click(t.restore);
    if (mode === "edited") f.sheet.entries = entries;
    if (mode === "another tab") f.browser.localStorage.setItem(draftKey, encodeSheet(entries, "newer"));
    assert.ok(await f.restore());
    assert.equal(f.sheet.notes, "live notes");
    assert.deepEqual(f.focus, []);
  }
});
