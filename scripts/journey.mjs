import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.GOSPEL_ARROW_BASE_URL ?? "http://localhost:3000";

async function request(path, options = {}) {
  const response = await fetch(new URL(path, baseUrl), { redirect: "manual", ...options });
  const body = await response.text();
  return { response, body };
}

test("login page is available for visitors", async () => {
  const { response, body } = await request("/login");
  assert.equal(response.status, 200);
  assert.match(body, /Continue with Google/i);
});

test("protected submission page redirects visitors to login", async () => {
  const { response, body } = await request("/submit?type=talent");
  const location = response.headers.get("location") ?? "";
  const isHttpRedirect = [307, 308].includes(response.status) && /\/login\?next=/i.test(location);
  // Next.js development rendering can serialize a server redirect into the
  // client fallback with status 200. Accept that representation while still
  // requiring the protected destination to be the login route.
  const isDevelopmentRedirect = response.status === 200 && /NEXT_REDIRECT/i.test(body) && /\/login\?next=/i.test(body);
  assert.ok(isHttpRedirect || isDevelopmentRedirect, `expected a redirect to login, received ${response.status}`);
});

test("health endpoint reports a known dependency state", async () => {
  const { response, body } = await request("/api/health");
  assert.ok([200, 503].includes(response.status), `unexpected health status ${response.status}`);
  const payload = JSON.parse(body);
  assert.ok(["ok", "degraded"].includes(payload.status));
  assert.equal(typeof payload.durationMs, "number");
});

test("public posts API validates post type", async () => {
  const { response, body } = await request("/api/public/posts?type=invalid");
  assert.equal(response.status, 400);
  assert.match(body, /valid post type/i);
});
