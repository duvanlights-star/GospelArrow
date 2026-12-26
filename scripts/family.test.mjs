import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { loadModule, moduleUrl } from "./load-module.mjs";

const inline = source => "data:text/javascript;base64," + Buffer.from(source).toString("base64");
const source = path => readFile(new URL(path, import.meta.url), "utf8");
const web = JSON.parse(await source("../lib/learn/web-readings.json"));
const plan = await moduleUrl("../lib/family/plan.ts", {
  "@/lib/courses/curriculum": await moduleUrl("../lib/courses/curriculum.ts"),
  "@/lib/courses/paths": await moduleUrl("../lib/courses/paths.ts"),
  "@/lib/learn/readings": await moduleUrl("../lib/learn/readings.ts", {
    "@/lib/learn/web-readings.json": inline("export default " + JSON.stringify(web)),
  }),
});
const { familySession, familyPlan, groups, sessions, rhythm, privacy } = await import(plan);
const { GET } = await loadModule("../app/family/plan.txt/route.ts", { "@/lib/family/plan": plan });
const references = [
  ["Genesis 15:1–6", "/courses/promise/2", 1, 6],
  ["Mark 2:13–17", "/courses/jesus/1", 13, 17],
  ["1 Corinthians 12:14–22", "/courses/church/3", 14, 22],
  ["1 Peter 4:8–11", "/courses/church/4", 8, 11],
];

test("each week uses the full numbered WEB reading from its related course", () => {
  assert.equal(sessions.length, references.length);
  for (const [index, [passage, path, start, end]] of references.entries()) {
    const result = familySession({ week: String(index + 1) });
    assert.equal(result.passage, passage);
    assert.equal(result.coursePath, path);
    assert.deepEqual(result.verses, web[passage]);
    assert.deepEqual(result.verses.map(verse => Number(verse.number)), Array.from({ length: end - start + 1 }, (_, i) => i + start));
  }
});

test("families can choose any of twelve discussions without changing the passage or activity", () => {
  assert.deepEqual([...groups].sort(), ["mixed", "older", "younger"]);
  const allQuestions = new Set();
  for (const [index, session] of sessions.entries()) {
    for (const item of [session.title, session.context, session.adult, session.activity, session.later]) assert.ok(item.trim());
    assert.match(session.prayer, /Amen\.$/);
    for (const group of groups) {
      const selected = familySession({ week: String(index + 1), group });
      assert.equal(selected.invalid, false);
      assert.equal(selected.group, group);
      assert.equal(selected.session, session);
      assert.equal(selected.questions, session.questions[group]);
      assert.equal(selected.questions.length, 2);
      for (const question of selected.questions) {
        assert.ok(question.endsWith("?"));
        allQuestions.add(question);
      }
    }
  }
  assert.equal(allQuestions.size, 24);
  assert.match(rhythm, /trusted adult/);
  assert.match(rhythm, /pass/);
  assert.match(privacy, /offline/);
  assert.match(sessions[3].adult, /never means hiding harm/);
});

test("unknown, malformed and repeated query values fall back independently", () => {
  assert.deepEqual(familySession(), familySession({ week: "1", group: "mixed" }));
  for (const week of ["", "0", "5", "01", "2.0", " 2", "3e0", 3, ["2"], ["2", "3"]]) {
    const selected = familySession({ week, group: "older" });
    assert.deepEqual([selected.week, selected.group, selected.invalid], [1, "older", true]);
  }
  for (const group of ["", "Older", "younger ", ["younger"], ["mixed", "older"], "__proto__", "constructor", null]) {
    const selected = familySession({ week: "3", group });
    assert.deepEqual([selected.week, selected.group, selected.invalid], [3, "mixed", true]);
  }
});

test("the text attachment includes all four full readings and every set of questions for offline use", async () => {
  const response = GET();
  const text = await response.text();
  assert.equal(text, familyPlan());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-disposition"), /^attachment; filename="[^"]+\.txt"$/);
  assert.equal(response.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.doesNotMatch(text.replaceAll("\r\n", ""), /[\r\n]/);
  assert.ok(text.includes(privacy) && text.includes(rhythm));
  assert.equal(text.match(/World English Bible/g)?.length, 4);
  for (const [index, session] of sessions.entries()) {
    const [passage] = references[index];
    const scripture = web[passage].map(verse => verse.number + " " + verse.text).join("\r\n");
    for (const value of [passage, scripture, session.title, session.context, session.adult, session.activity,
      session.prayer, session.later, ...Object.values(session.questions).flat()]) assert.ok(text.includes(value));
  }
});

// Render the real server page without starting Next, signing in, or visiting
// another page. Only the surrounding shell, styles and navigation are mocked.
async function component(path, imports = {}) {
  const result = ts.transpileModule(await source(path), {
    fileName: path,
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  let code = result.outputText;
  for (const [name, url] of Object.entries({ "react/jsx-runtime": import.meta.resolve("react/jsx-runtime"), ...imports })) {
    code = code.replaceAll(JSON.stringify(name), JSON.stringify(url));
  }
  return inline(code);
}
const link = inline("import { createElement } from " + JSON.stringify(import.meta.resolve("react")) + ";" +
  "export default function Link({ href, children, ...props }) {" +
  "const url = typeof href === 'string' ? href : href.pathname + (href.query ? '?' + new URLSearchParams(href.query) : '');" +
  "return createElement('a', { href: url, 'aria-current': props['aria-current'] }, children); }");
const pairs = await moduleUrl("../lib/study/pairs.ts");
const { comparisonFor } = await import(pairs);
const { default: FamilyPage, generateMetadata } = await import(await component("../app/family/page.tsx", {
  "@/lib/study/pairs": pairs,
  "next/link": link,
  "@/components/layout/AppShell": inline("export const AppShell = ({ children }) => children;"),
  "@/components/family/PrintWeek": await component("../components/family/PrintWeek.tsx"),
  "@/components/family/FamilyArt": await component("../components/family/FamilyArt.tsx"),
  "@/lib/family/plan": plan,
  "@/lib/seo": await moduleUrl("../lib/seo.ts"),
  "./family.module.css": inline("export default { plan: 'plan' };"),
}));

test("rendered week and question selectors preserve the other choice, with no child forms or contact links", async () => {
  for (const [i, session] of sessions.entries()) {
    for (const group of groups) {
      const week = String(i + 1);
      const html = renderToStaticMarkup(await FamilyPage({ searchParams: Promise.resolve({ week, group }) }));
      const selected = familySession({ week, group });
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      assert.equal(html.match(/aria-current="page"/g)?.length, 2);
      assert.ok(html.includes('href="#family-questions"') && html.includes('id="family-questions"'));
      assert.ok(html.includes('href="/family/plan.txt"') && html.includes("Print this week"));
      for (const path of [selected.coursePath, comparisonFor(selected.passage), "/churches/leadership"]) {
        assert.ok(html.includes('href="' + path.replaceAll("&", "&amp;") + '"'));
      }
      for (const other of groups) {
        assert.ok(html.includes('href="/family?week=' + week + '&amp;group=' + other + '"'));
        for (const question of session.questions[other]) assert.equal(html.includes(renderToStaticMarkup(question)), other === group);
      }
      for (const index of sessions.keys()) assert.ok(html.includes('href="/family?week=' + (index + 1) + '&amp;group=' + group + '"'));
      for (const line of [...selected.verses.map(verse => verse.text), session.adult, session.activity, session.prayer, session.later]) {
        assert.ok(html.includes(renderToStaticMarkup(line)));
      }
      assert.doesNotMatch(html, /<(form|input|textarea)\b|href="(https?:|mailto:|\/community|\/login)/);
    }
  }
});

test("invalid selections never appear in page markup, links or metadata", async () => {
  const props = { searchParams: Promise.resolve({ week: "private-name", group: ["private-name"] }) };
  const html = renderToStaticMarkup(await FamilyPage(props));
  const metadata = await generateMetadata(props);
  assert.ok(html.includes('role="status"') && html.includes(references[0][0]));
  assert.doesNotMatch(html + JSON.stringify(metadata), /private-name/);
  assert.equal(new URL(metadata.alternates.canonical).pathname, "/family");
});
