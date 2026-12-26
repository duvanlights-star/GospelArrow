import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
import { loadModule, moduleUrl } from "./load-module.mjs";

const draft = await loadModule("../lib/study/draft.ts");
const { encodeSheet, draftKey, libraryKey, noteLimit, readDraft, resolveSheet, writeDraft } = draft;
const named = await loadModule("../lib/study/draft-library.ts", {
  "./draft": await moduleUrl("../lib/study/draft.ts"), "@/lib/gospel/languages": await moduleUrl("../lib/gospel/languages.ts"),
});
const { draftContent, parseLibrary, resolveStudy, filterDrafts } = named;
const labels = await moduleUrl("../lib/study/labels.ts");
const { draftLabels } = await loadModule("../lib/study/draft-labels.ts", { "./labels": labels });
const { deskLabels } = await loadModule("../lib/study/desk-labels.ts", { "./labels": labels });
const { localeIds, languages } = await loadModule("../lib/gospel/languages.ts");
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
const pair = { left: "John 20:1–18", right: "John 20:11–18", focus: { passage: source.reference, verse: "John 20:16" } };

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

function browserFixture(value = null, collection = null) {
  const writes = [];
  const cells = new Map([[draftKey, value], [libraryKey, collection]]);
  const browser = new EventTarget();
  browser.localStorage = {
    getItem(key) { assert.ok(cells.has(key)); return cells.get(key); },
    setItem(key, item) {
      assert.ok(cells.has(key));
      if (browser.full) throw new Error("Quota");
      writes.push(item);
      cells.set(key, item);
    },
    removeItem(key) { assert.ok(cells.has(key)); writes.push(null); cells.set(key, null); },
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
async function compile(name) {
  const input = await readFile(new URL("../components/study/" + name + ".tsx", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(input, { compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
  } });
  return new Function("exports", "require", "window", "document", outputText);
}
const factory = await compile("StudyDraft");
const count = await compile("DraftCount");
const shelf = await compile("DraftShelf");
function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree?.props) return [];
  return [tree, ...nodes(tree.props.children)];
}
function fixture(initial = null, locale = "en", collection = null) {
  const { browser, writes } = browserFixture(initial, collection);
  const files = [], slots = [], focus = [];
  const jsx = (type, props) => ({ type, props });
  const sheet = {
    entries: [], notes: "", language: locale, comparison: pair,
    replace(entries, notes, context) {
      sheet.entries = entries;
      sheet.notes = notes;
      if (context) {
        sheet.comparison = { left: context.pair[0].reference, right: context.pair[1].reference, focus: context.focus };
        sheet.language = context.language;
      }
    },
  };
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
      useMemo: fn => fn(),
      useEffect: fn => { effect = fn; },
      useSyncExternalStore: (_, snapshot) => snapshot(),
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "@/components/learning/DraftGuard": { DraftGuard: guard },
    "@/lib/study/draft": { ...draft, downloadSheet: text => { files.push(text); return !browser.downloadBlocked; } },
    "@/lib/study/desk-labels": { deskLabels }, "@/lib/study/draft-labels": { draftLabels },
    "@/lib/study/sheet": { studySheet }, "./StudyLanguage": { useGuideLanguage: () => [sheet.language] },
    "@/lib/study/draft-library": named, "@/lib/gospel/languages": { localeIds, languages },
    "@/lib/study/readings": { library },
  };
  modules["./DraftCount"] = {};
  modules["./DraftShelf"] = {};
  count(modules["./DraftCount"], key => modules[key], browser);
  shelf(modules["./DraftShelf"], key => modules[key], browser);
  const exports = {};
  factory(exports, key => modules[key], browser, { getElementById: id => ({ focus() { focus.push(id); } }) });
  const render = () => {
    cursor = 0;
    tree = nodes(exports.StudyDraft(sheet));
    const list = tree.find(node => node.type === modules["./DraftShelf"].DraftShelf);
    if (list) tree.push(...nodes(list.type(list.props)));
    return tree.find(node => node.type === guard)?.props;
  };
  const expand = () => {
    render();
    const button = tree.find(node => node.props["aria-expanded"] === false);
    if (button) button.props.onClick();
  };
  const field = (type, value) => {
    render();
    const node = tree.find(node => node.type === "select" ? type === "select" : node.props.type === type);
    node.props.onChange({ target: { value } });
  };
  const click = label => {
    if ([draftLabels(sheet.language).restore, draftLabels(sheet.language).remove].includes(label)) expand();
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
  return { render, click, restore, browser, files, sheet, writes, focus, expand, field,
    controls: () => { render(); return tree.filter(node => node.type === "button").map(node => node.props); },
    copies: () => parseLibrary(readDraft(browser, libraryKey)),
    count: () => modules["./DraftCount"].DraftCount(),
  };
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
  const first = readDraft(f.browser, libraryKey);
  assert.equal(f.copies()[0].content.name, pair.left + " · " + pair.right);
  assert.deepEqual(f.writes, [first]);
  assert.equal(f.render(), undefined);
  f.sheet.notes = "new words";
  assert.ok(f.render());
  f.click(t.update);
  f.click(t.remove);
  assert.deepEqual(f.writes, [first]);
  f.browser.approved = true;
  f.browser.full = true;
  f.click(t.update);
  assert.ok(f.render());
  assert.equal(readDraft(f.browser, libraryKey), first);
  f.browser.full = false;
  f.click(t.update);
  assert.equal(f.render(), undefined);
  f.click(t.remove);
  assert.equal(readDraft(f.browser, libraryKey), null);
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

test("each language restores the same pair order, selected side, exact marked WEB text, name and notes", async () => {
  for (const language of localeIds) {
    const reverse = { left: pair.right, right: pair.left, focus: pair.focus };
    const expected = draftContent("Práctica del martes", reverse, language, entries, note);
    const record = { id: "local-1", content: expected };
    const data = JSON.stringify([record]);
    const f = fixture(null, "en", data);
    assert.equal(f.count(), 1);
    assert.ok(!JSON.stringify(f.controls()).includes(expected.name));
    assert.ok(!JSON.stringify(f.controls()).includes(note.trim()));
    assert.equal(f.render(), undefined);
    f.click(t.restore);
    assert.equal(await f.restore(), undefined);
    assert.equal(f.sheet.language, language);
    assert.deepEqual(f.sheet.comparison, reverse);
    assert.deepEqual(f.sheet.entries, entries);
    assert.equal(f.sheet.notes, note);
    assert.deepEqual(f.writes, []);
    f.sheet.comparison = pair;
    assert.ok(f.render());
    f.sheet.comparison = reverse;
    f.sheet.language = language === "en" ? "ar" : "en";
    assert.ok(f.render());
    f.sheet.language = language;
    f.field("text", "Edited name");
    assert.ok(f.render());
  }
});

test("named drafts coexist with the earlier copy, filter locally and can be individually removed", async () => {
  const f = fixture(raw);
  f.click(t.restore);
  await f.restore();
  f.field("text", "Méditation");
  f.click(t.copy);
  const first = f.copies()[0];
  assert.equal(first.content.name, "Méditation");
  f.sheet.language = "es";
  f.field("text", "Mañana");
  f.sheet.notes = "otro encuentro";
  f.click(draftLabels("es").copy);
  const second = f.copies()[0];
  assert.notEqual(first.id, second.id);
  assert.deepEqual(f.copies(), [second, first]);
  assert.equal(f.count(), 3);
  assert.equal(readDraft(f.browser), raw);
  assert.deepEqual(filterDrafts(f.copies(), "meditation", ""), [first]);
  assert.deepEqual(filterDrafts(f.copies(), "encuentro JOHN 20:16", "es"), [second]);
  assert.deepEqual(filterDrafts(f.copies(), "encuentro", "en"), []);
  f.expand();
  f.field("search", "meditation");
  const results = () => f.controls().filter(button => button.children === draftLabels("es").restore);
  assert.equal(results().length, 1);
  assert.ok(results()[0]["aria-label"].includes(first.content.name));
  f.field("select", "es");
  assert.equal(results().length, 0);
  f.click(draftLabels("es").clear);
  assert.equal(results().length, 3);
  f.browser.approved = true;
  f.click(draftLabels("es").remove);
  assert.deepEqual(f.copies(), [first]);
  assert.equal(readDraft(f.browser), raw);
  assert.equal(f.sheet.notes, "otro encuentro");
  assert.ok(f.render());
});

test("invalid collections, fabricated contexts and mismatched focus never replace active sheets", async () => {
  const item = draftContent("Example", pair, "ar", entries, note);
  const data = [{ id: "first", content: item }];
  for (const value of ["{", "null", JSON.stringify(data.concat(data)), JSON.stringify([{ id: "x", content: { ...item, language: "__proto__" } }])]) {
    assert.equal(parseLibrary(value), null);
    const f = fixture(raw, "en", value);
    assert.ok(!f.controls().some(button => button.children === t.save));
    assert.deepEqual(f.writes, []);
    f.click(t.restore);
    await f.restore();
    assert.equal(f.sheet.notes, note);
  }
  for (const broken of [{ ...item, left: "/private" }, { ...item, left: pair.right },
    { ...item, focus: { passage: pair.right, verse: "John 20:1" } }, { ...item, language: "__proto__" }]) {
    assert.equal(resolveStudy(broken, library), null);
  }
  const f = fixture(null, "en", JSON.stringify(data));
  f.click(t.restore);
  f.sheet.comparison = { left: "John 1:35–42", right: "Micah 6:6–8" };
  await f.restore();
  assert.deepEqual(f.sheet.entries, []);
  assert.equal(f.sheet.language, "en");
});

test("a stale active draft cannot silently overwrite a more recent edit from another tab", async () => {
  const f = fixture();
  f.field("text", "Pair only");
  f.click(t.save);
  const [record] = f.copies();
  assert.deepEqual(resolveStudy(record.content, library).entries, []);
  f.sheet.notes = "my edit";
  const newer = { id: record.id, content: { ...record.content, notes: "other edit" } };
  f.browser.localStorage.setItem(libraryKey, JSON.stringify([newer]));
  assert.ok(f.render());
  assert.ok(!f.controls().some(button => button.children === t.update));
  f.click(t.copy);
  assert.equal(f.copies()[0].content.notes, "my edit");
  assert.deepEqual(f.copies()[1], newer);
});
