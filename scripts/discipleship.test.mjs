import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadModule, moduleUrl } from "./load-module.mjs";

const { localeIds, copyGuide } = await loadModule("../lib/gospel/languages.ts");
const { sessionIds, sessions, passages } = await loadModule("../lib/discipleship/sessions.ts");
const { studyPath, meetingPath } = await loadModule("../lib/discipleship/paths.ts");
const { scriptureLink } = await loadModule("../lib/discipleship/scripture.ts");
const { studyLabels, localNumber } = await loadModule("../lib/discipleship/labels.ts");
const webText = await readFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8");
const { courseText, studyMetadata, studyAlternates, isSession, studyNarration } = await loadModule("../lib/discipleship/course.ts", {
  "@/lib/seo": await moduleUrl("../lib/seo.ts"),
  "@/lib/gospel/languages": await moduleUrl("../lib/gospel/languages.ts"),
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": "data:text/javascript;base64," + Buffer.from("export default " + webText).toString("base64"),
  }),
  "./sessions": await moduleUrl("../lib/discipleship/sessions.ts"),
  "./labels": await moduleUrl("../lib/discipleship/labels.ts"),
  "./paths": await moduleUrl("../lib/discipleship/paths.ts"),
  "./scripture": await moduleUrl("../lib/discipleship/scripture.ts"),
});

test("discipleship paths and localized metadata select the same lesson in each language", () => {
  for (const invalid of ["", "PRAY", "constructor", "toString", "__proto__", "serve?draft=test", "witness#top", null]) {
    assert.equal(isSession(invalid), false);
  }
  for (const id of sessionIds) {
    assert.ok(isSession(id));
    const links = studyAlternates(id);
    assert.deepEqual(Object.keys(links).sort(), ["x-default", ...localeIds].sort());
    assert.equal(links["x-default"], links.en);
    for (const locale of localeIds) {
      const metadata = studyMetadata(locale, id);
      assert.equal(metadata.description, sessions[locale][id].question);
      assert.ok(metadata.title.includes(sessions[locale][id].reference));
      assert.equal(metadata.openGraph.url, links[locale]);
      assert.equal(metadata.alternates.canonical, links[locale]);
      assert.deepEqual(metadata.alternates.languages, links);
      assert.equal(links[locale], new URL(links.en).origin + studyPath(locale, id));
    }
  }
});

test("non-English passages link only to the selected Bible.com edition and exact reference", () => {
  const versions = { es: "RVR1960", fr: "LSG", pt: "NVI", ar: "AVD", sw: "SRUV" };
  const expected = { follow: "JHN.1.35-42", pray: "LUK.11.1-4", serve: "LUK.10.25-37", witness: "1PE.3.15-16" };
  for (const id of sessionIds) {
    assert.equal(scriptureLink("en", id), null);
    for (const [locale, version] of Object.entries(versions)) {
      const { url, code } = scriptureLink(locale, id);
      assert.equal(code, version);
      const link = new URL(url);
      assert.equal(link.origin, "https://www.bible.com");
      assert.equal(link.search + link.hash, "");
      const [, lang, bible, number, ref] = link.pathname.split("/");
      assert.match(number, /^\d+$/);
      assert.deepEqual([lang, bible, ref], [locale, "bible", expected[id] + "." + version]);
    }
  }
});

test("offline packs include each session, local references, full WEB verses and clean public links", () => {
  const web = JSON.parse(webText);
  for (const locale of localeIds) {
    const pack = courseText(locale);
    assert.ok(Buffer.byteLength(pack) < 28000);
    assert.equal(pack.match(/World English Bible/g)?.length, 4);
    for (const [index, id] of sessionIds.entries()) {
      const labels = studyLabels[locale];
      const study = sessions[locale][id];
      assert.ok(pack.includes(labels.session + " " + localNumber(locale, index + 1)));
      const spoken = studyNarration(locale, id);
      assert.deepEqual(spoken, [study.title, study.reference, labels.reflect, study.summary, labels.question,
        study.question, labels.practice, study.practice, labels.prayer, study.prayer]);
      for (const value of [...spoken, studyAlternates(id)[locale], ...web[passages[id]].map(v => v.number + " " + v.text)]) {
        assert.ok(pack.includes(value), locale + " " + id + " " + value.slice(0, 24));
      }
      if (locale !== "en") assert.ok(pack.includes(scriptureLink(locale, id).url));
    }
  }
  assert.equal(localNumber("ar", 4), "٤");
});

test("a shared session link contains no location search, comparison choices or personal progress", async () => {
  for (const locale of localeIds) {
    const written = [];
    const clipboard = { async writeText(value) { written.push(value); } };
    for (const id of sessionIds) {
      const path = studyPath(locale, id);
      const status = await copyGuide(locale, "https://example.org/from?private=someone#progress", { clipboard }, path);
      assert.equal(status, "copied");
      assert.equal(written.at(-1), "https://example.org" + path);
      assert.equal(await copyGuide(locale, "https://example.org/", {}, path), "manual");
    }
  }
});

test("moving into a church study uses the selected pair, with a default for solo visitors", () => {
  for (const id of sessionIds) {
    for (const host of localeIds) {
      for (const guest of localeIds) {
        assert.equal(meetingPath(id, host, guest), "/churches?session=" + id + "&host=" + host + "&guest=" + guest + "#meeting-plan");
      }
      assert.equal(meetingPath(id, host), meetingPath(id, host, host === "en" ? "es" : "en"));
    }
  }
});
