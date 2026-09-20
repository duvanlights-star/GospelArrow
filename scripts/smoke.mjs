import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.GOSPEL_ARROW_BASE_URL ?? "http://localhost:3000";
const routes = [
  ["/", "Discover and Share Your Gift"],
  ["/learn", "Learn"],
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

for (const [path, expectedText] of routes) {
  test(`${path} responds with expected public content`, async () => {
    const response = await fetch(new URL(path, baseUrl));
    assert.equal(response.ok, true, `${path} returned ${response.status}`);
    const body = await response.text();
    assert.match(body, new RegExp(expectedText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  });
}

test("public pages include launch security headers", async () => {
  const response = await fetch(new URL("/", baseUrl));
  const csp = response.headers.get("content-security-policy") ?? "";
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'self'/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.match(response.headers.get("permissions-policy") ?? "", /camera=\(\)/);
});
