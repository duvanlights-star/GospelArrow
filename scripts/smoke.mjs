import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.GOSPEL_ARROW_BASE_URL ?? "http://localhost:3000";
const routes = [
  ["/talents", "Talents"],
  ["/testimonies", "Testimonies"],
  ["/community", "Fellowship Chat"],
  ["/news", "Christian News"],
  ["/posting-guide", "GospelArrow posting guide"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms of use"],
  ["/robots.txt", "User-agent"],
  ["/sitemap.xml", "urlset"],
];

async function publicContent(path) {
  const response = await fetch(new URL(path, baseUrl));
  assert.equal(response.ok, true, `${path} returned ${response.status}`);
  // Match server-rendered elements, not the serialized React payload.
  return (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

for (const [path, expectedText] of routes) {
  test(`${path} responds with expected public content`, async () => {
    const body = await publicContent(path);
    assert.match(body, new RegExp(expectedText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  });
}

test("home offers a direct route to the Gospel lesson", async () => {
  const home = await publicContent("/");
  assert.ok(/<h1\b/i.test(home), "Missing home page heading");
  assert.ok(/<a\b[^>]*\bhref="\/learn\?lesson=gospel"/.test(home), "Missing Gospel lesson link");
});

// The section and chapter navigations can both link to the current lesson.
// Check the chapter selection itself even when an editor has archived a lesson.
function chapterLinks(html) {
  const nav = html.match(/<nav\b[^>]*aria-label="Good News chapters"[^>]*>[\s\S]*?<\/nav>/i)?.[0];
  return nav?.match(/<a\b[^>]*>/gi) ?? [];
}

test("Learn renders published chapters and honours direct links before hydration", async () => {
  const learn = await publicContent("/learn");
  assert.ok(/<h1\b/i.test(learn), "Missing Learn page heading");
  const chapters = chapterLinks(learn);
  if (!chapters.length) {
    assert.ok(/role="status"[^>]*>[^<]*lessons/i.test(learn), "Missing chapters or empty state");
    return;
  }
  assert.equal(chapters.filter(link => link.includes('aria-current="page"')).length, 1);
  for (const link of chapters.slice(0, 3)) {
    const path = link.match(/\bhref="(\/learn\?lesson=[a-z0-9-]+)"/)?.[1];
    assert.ok(path, "Missing lesson URL");
    const reading = await publicContent(path);
    const current = chapterLinks(reading).filter(item => item.includes('aria-current="page"'));
    assert.equal(current.length, 1, `Expected one selected chapter on ${path}`);
    assert.ok(current[0].includes(`href="${path}"`), `Wrong selected chapter on ${path}`);
    // Custom lessons need not include an excerpt. Each quoted verse should
    // have a link to the same full passage in the named translation.
    for (const [, citation] of reading.matchAll(/<blockquote\b[^>]*\bcite="([^"]+)"/gi)) {
      const source = new URL(citation.replaceAll("&amp;", "&"));
      assert.equal(source.origin, "https://www.biblegateway.com");
      assert.equal(source.searchParams.get("version"), "WEB");
      assert.ok(reading.includes(`href="${citation}"`), `Missing reading link for ${citation}`);
    }
  }
});

for (const section of ["figures", "messengers"]) {
  const path = `/learn?section=${section}`;
  test(`${path} marks the requested gallery as current`, async () => {
    const body = await publicContent(path);
    assert.ok(/<h1\b/i.test(body), `Missing heading for ${section}`);
    const links = body.match(/<a\b[^>]*>/gi) ?? [];
    assert.ok(links.some(link => link.includes(`href="${path}"`) && link.includes('aria-current="page"')),
      `No current link for ${path}`);
  });
}

test("public pages include launch security headers", async () => {
  const response = await fetch(new URL("/", baseUrl));
  const csp = response.headers.get("content-security-policy") ?? "";
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.match(response.headers.get("permissions-policy") ?? "", /camera=\(\)/);
});
