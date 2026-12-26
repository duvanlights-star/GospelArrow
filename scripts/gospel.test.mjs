import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { moduleUrl, loadModule } from "./load-module.mjs";

const { isLanguage, copyGuide, languages, localeIds, guidePath } = await loadModule("../lib/gospel/languages.ts");
const { guides } = await loadModule("../lib/gospel/guides.ts");
const source = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const { guideAlternates, guideMetadata, narration, offlineGuide } = await loadModule("../lib/gospel/publication.ts", {
  "@/lib/seo": await moduleUrl("../lib/seo.ts"),
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + source).toString("base64"),
  }),
  "./languages": await moduleUrl("../lib/gospel/languages.ts"),
  "./guides": await moduleUrl("../lib/gospel/guides.ts"),
});

test("only fixed language IDs can select a guide, its URL and its download", () => {
  for (const invalid of ["", "es-MX", "AR", "ar?draft=private", "fr#reader", "toString", "constructor", "__proto__", null]) {
    assert.equal(isLanguage(invalid), false);
  }
  for (const id of localeIds) {
    assert.equal(isLanguage(id), true);
    assert.equal(guidePath(id), "/gospel/" + id);
    assert.equal(languages[id].dir, id === "ar" ? "rtl" : "ltr");
    assert.deepEqual(Object.keys(languages[id]), Object.keys(languages.en));
    assert.ok(Object.values(languages[id]).every(text => text.trim()));
  }
});

test("the chooser and all localized previews point back to each other on one public origin", () => {
  assert.deepEqual(Object.keys(guideAlternates).sort(), ["x-default", ...localeIds].sort());
  const chooser = new URL(guideAlternates["x-default"]);
  assert.equal(chooser.href, chooser.origin + "/gospel");
  for (const id of [undefined, ...localeIds]) {
    const metadata = guideMetadata(id);
    const url = id ? chooser.href + "/" + id : chooser.href;
    assert.equal(metadata.alternates.canonical, url);
    assert.deepEqual(metadata.alternates.languages, guideAlternates);
    assert.equal(metadata.openGraph.url, url);
    assert.equal(metadata.twitter.title, metadata.title);
    if (id) {
      assert.equal(metadata.openGraph.locale, languages[id].region);
      assert.equal(metadata.description, guides[id].intro);
      assert.equal(metadata.title, guides[id].title);
    }
  }
});

test("narration contains only localized public prose, offline text also includes every English verse", () => {
  const web = JSON.parse(source);
  for (const id of localeIds) {
    const guide = guides[id];
    const expected = [guide.title, guide.intro, ...guide.sections.flatMap(item => [item.title, item.body]),
      guide.prayerTitle, guide.prayer, guide.nextTitle, guide.next];
    assert.deepEqual(narration(id), expected);
    const text = offlineGuide(id);
    assert.ok(Buffer.byteLength(text) < 24000);
    assert.equal(text.match(/https?:\/\/[^\s]+/g)?.join(""), guideAlternates[id]);
    for (const line of [...expected, languages[id].about, "World English Bible"]) assert.ok(text.includes(line));
    for (const section of guide.sections) {
      assert.ok(text.includes(section.reference));
      for (const verse of web[section.passage]) assert.ok(text.includes(verse.number + " " + verse.text));
    }
  }
});

test("copying never forwards a query, draft or fragment and handles a blocked clipboard", async () => {
  const url = "https://example.org/gospel/en?draft=private#more";
  const written = [];
  const browser = { clipboard: { writeText: async value => written.push(value) } };
  assert.equal(await copyGuide("sw", url, browser), "copied");
  assert.deepEqual(written, ["https://example.org/gospel/sw"]);
  assert.equal(await copyGuide("fr", url, {}), "manual");
  assert.equal(await copyGuide("fr", url, { get clipboard() { throw new Error("blocked"); } }), "manual");
  assert.equal(await copyGuide("fr", url, { clipboard: { async writeText() { throw new Error("permission denied"); } } }), "manual");
});
