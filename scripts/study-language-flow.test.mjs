import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { loadModule, moduleUrl } from "./load-module.mjs";

const pairs = await moduleUrl("../lib/study/pairs.ts");
const languages = await moduleUrl("../lib/gospel/languages.ts");
const { localeIds } = await import(languages);
const { connections, passageKey, comparisonPath } = await import(pairs);
const { linkedLanguage, withLanguage, comparisonLink, comparisonVerse } = await loadModule("../lib/study/navigation.ts", {
  "@/lib/gospel/languages": languages, "@/lib/study/pairs": pairs,
});
const { explorePath, memorisePath } = await loadModule("../lib/explore/links.ts", { "@/lib/study/pairs": pairs });

test("language and selected verse survive each public study link without private fields", () => {
  for (const language of localeIds) {
    const suffix = language === "en" ? "" : "&lang=" + language;
    assert.equal(withLanguage(explorePath("Romans 16:3–5", "Romans 16:4"), language),
      "/explore?passage=romans-16-3-5&verse=romans-16-4" + suffix);
    assert.equal(withLanguage(memorisePath("Romans 16:3–5", "Romans 16:4"), language),
      "/learn/memorise?verse=romans-16-4&passage=romans-16-3-5" + suffix);
    assert.equal(linkedLanguage(language), language);
  }
  for (const value of [undefined, ["ar", "es"], "__proto__", "es&notes=private", "invalid"]) {
    assert.equal(linkedLanguage(value), undefined);
  }
});

test("swapping comparisons preserves the originating passage and verse on either side", () => {
  for (const pair of connections) for (const language of localeIds) for (const order of [false, true]) {
    const [left, right] = order ? [pair.right, pair.left] : [pair.left, pair.right];
    const verse = pair.left.split("–")[0];
    const anchor = { passage: pair.left, verse };
    const path = comparisonLink(left, right, language, anchor);
    const url = new URL(path, "https://example.test");
    const query = Object.fromEntries(url.searchParams);
    assert.equal(query.lang ?? "en", language);
    assert.equal(query.verse, passageKey(verse));
    assert.equal(query.side, order ? "right" : "left");
    const reading = ref => ({ reference: ref, verses: [{ reference: ref.split("–")[0] }] });
    const selection = { left: reading(left), right: reading(right), invalid: false };
    assert.deepEqual(comparisonVerse(selection, query), anchor);
    for (const bad of [{ side: "__proto__" }, { verse: "unknown" }, { verse: [query.verse] }, { side: ["right"] }]) {
      assert.equal(comparisonVerse(selection, { ...query, ...bad }), undefined);
    }
    assert.equal(comparisonVerse({ ...selection, invalid: true }, query), undefined);
    assert.equal(comparisonLink(left, right, "en"), comparisonPath(left, right));
  }
});

// Render the public controls without a browser or local storage. Use the same
// English WEB readings, translated prompts and language context as the pages.
const require = createRequire(import.meta.url);
const web = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const readings = await moduleUrl("../lib/study/readings.ts", {
  "./pairs": pairs,
  "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + web).toString("base64"),
});
const { studyStart } = await import(readings);
const { connectionFor } = await loadModule("../lib/study/connections.ts", { "./pairs": pairs });
const labels = await moduleUrl("../lib/study/labels.ts");
const care = await moduleUrl("../lib/explore/care.ts");
const { references, starters, memorySelection } = await loadModule("../lib/memory/selection.ts", {
  "@/lib/study/readings": readings, "@/lib/study/pairs": pairs, "@/lib/explore/care": care,
});
const modules = {
  "@/lib/study/navigation": { comparisonLink, withLanguage },
  "@/lib/study/pairs": await import(pairs),
  "@/lib/study/desk-labels": await loadModule("../lib/study/desk-labels.ts", { "./labels": labels }),
  "@/lib/study/draft-labels": await loadModule("../lib/study/draft-labels.ts", { "./labels": labels }),
  "@/lib/study/draft": await loadModule("../lib/study/draft.ts"),
  "@/lib/study/draft-library": await loadModule("../lib/study/draft-library.ts", {
    "./draft": await moduleUrl("../lib/study/draft.ts"), "@/lib/gospel/languages": languages,
  }),
  "@/lib/explore/care": await import(care),
  "@/lib/explore/links": { explorePath, memorisePath },
  "@/lib/learn/scripture": {},
  "@/lib/memory/labels": await loadModule("../lib/memory/labels.ts", { "@/lib/study/labels": labels }),
  "@/lib/memory/practice": await loadModule("../lib/memory/practice.ts"),
  "@/lib/memory/reviews": await loadModule("../lib/memory/reviews.ts"),
  "@/components/courses/CopyText": { CopyText: ({ text }) => createElement("button", null, text) },
  "@/lib/study/sheet": {},
  "./study.module.css": {},
  "next/dynamic": () => () => null,
};
async function component(name) {
  const source = await readFile(new URL("../components/" + name + ".tsx", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022,
  } });
  const exports = {};
  new Function("exports", "require", outputText)(exports, name => modules[name] ?? require(name));
  return exports;
}
modules["@/lib/study/labels"] = await import(labels);
modules["@/lib/gospel/languages"] = await import(languages);
modules["@/components/courses/RememberLanguage"] = { RememberLanguage: () => null };
modules["@/lib/courses/study-language"] = { studyLanguage: { subscribe() {}, active: () => "en" } };
const context = await component("study/StudyLanguage");
modules["@/components/study/StudyLanguage"] = modules["./StudyLanguage"] = context;
modules["./StudyGuide"] = await component("study/StudyGuide");
modules["@/components/learning/DraftGuard"] = await component("learning/DraftGuard");
modules["./DraftCount"] = await component("study/DraftCount");
modules["./DraftShelf"] = await component("study/DraftShelf");
modules["./StudyDraft"] = await component("study/StudyDraft");
modules["./Reviews"] = await component("memory/Reviews");
modules["./Practice"] = await component("memory/Practice");
modules["./Collection"] = await component("memory/Collection");
const { MemoryReader } = await component("memory/MemoryReader");
const { StudyDesk } = await component("study/StudyDesk");
function render(language, page, props) {
  return renderToStaticMarkup(createElement(context.GuideLanguageProvider, { linked: language }, createElement(page, props)))
    .replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
}

test("memory renders translated guidance before the WEB and keeps the locale for alternatives, return and finder links", () => {
  const selection = memorySelection("matthew-5-43", "matthew-5-43-48");
  for (const language of localeIds) {
    const text = render(language, MemoryReader, { selection, references, starters });
    const note = modules["@/lib/explore/care"].translatedCare("Matthew 5:43–48", language);
    const t = modules["@/lib/memory/labels"].memoryLabels(language);
    assert.ok(text.includes('<article lang="' + language + '" dir="' + t.dir + '"'));
    assert.ok(text.includes('<blockquote lang="en" dir="ltr"'));
    assert.ok(text.includes(note) && text.indexOf(note) < text.indexOf(t.hide));
    for (const path of [selection.explore, memorisePath("Matthew 5:43–48", "Matthew 5:44"), "/learn/memorise?verse=romans-12-15"]) {
      assert.ok(text.includes('href="' + withLanguage(path, language) + (path === selection.explore ? "" : "#verse") + '"'), path);
    }
  }
});

test("both comparison orders show the translated connection, preserving the selected verse in copy, return and memory links", () => {
  const pair = connections[0];
  const versions = Object.fromEntries(localeIds.map(code => [code, connectionFor(pair.left, pair.right, code)]));
  const guides = { titles: {}, first: { name: pair.title, versions } };
  const focus = { passage: pair.left, verse: pair.left.split("–")[0] };
  for (const language of localeIds) for (const order of [false, true]) {
    const [left, right] = order ? [pair.right, pair.left] : [pair.left, pair.right];
    const initial = studyStart({ left: passageKey(left), right: passageKey(right) });
    const origin = "https://example.test";
    const text = render(language, StudyDesk, { initial, focus, guides, origin });
    const t = modules["@/lib/study/desk-labels"].deskLabels(language);
    const draft = modules["@/lib/study/draft-labels"].draftLabels(language);
    assert.ok(text.includes(draft.name) && text.includes(draft.privacy) && text.includes(draft.save));
    assert.ok(text.includes('<div dir="' + t.dir + '" lang="' + language + '">'));
    assert.ok(text.includes(t.swap) && text.includes('<p lang="en" dir="ltr">'));
    for (const value of Object.values(versions[language])) assert.ok(text.includes(value), value);
    assert.equal(text.match(/data-target="true"/g)?.length, 1);
    assert.ok(text.includes(origin + comparisonLink(left, right, language, focus)));
    for (const path of [explorePath, memorisePath]) {
      assert.ok(text.includes('href="' + withLanguage(path(focus.passage, focus.verse), language) + '"'));
    }
  }
});
