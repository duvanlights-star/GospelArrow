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

test("sign-in explains the requested action and offers help and a guest route", async () => {
  for (const [next, heading, back] of [
    ["/submit?type=testimony", "Sign in to share your testimony", "/testimonies"],
    ["/submit?type=talent", "Sign in to share your gift", "/talents"],
    ["/community", "Sign in to join Fellowship Chat", "/community"],
  ]) {
    const { response, body } = await request("/login?next=" + encodeURIComponent(next));
    assert.equal(response.status, 200);
    const html = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    assert.ok(html.includes(heading), "Missing sign-in context for " + next);
    for (const path of [back, "/faq#sign-in", "/contact", "/privacy", "/terms", "/discover"]) {
      assert.ok(html.includes('href="' + path + '"'), "Missing sign-in link " + path);
    }
  }
});

test("cancelled sign-in preserves the intended page and offers a retry", async () => {
  const next = "/submit?type=testimony";
  const { response } = await request("/auth/callback?next=" + encodeURIComponent(next));
  assert.ok([302, 303, 307].includes(response.status));
  const retry = new URL(response.headers.get("location"), baseUrl);
  assert.equal(retry.pathname, "/login");
  assert.equal(retry.searchParams.get("next"), next);
  assert.equal(retry.searchParams.get("error"), "auth");
  const { body } = await request(retry.pathname + retry.search);
  assert.ok(body.includes('role="alert"') && body.includes("Continue with Google"));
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
  assert.deepEqual(Object.keys(payload).sort(), ["checkedAt", "database", "durationMs", "publicPosts", "status"]);
  assert.equal(response.status === 200, payload.status === "ok");
  assert.equal(payload.status === "ok", payload.database === "ok" && payload.publicPosts === "ok");
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(response.headers.has("set-cookie"), false);
});

test("public posts API validates post type", async () => {
  const { response, body } = await request("/api/public/posts?type=invalid");
  assert.equal(response.status, 400);
  assert.match(body, /valid post type/i);
});

test("administrator recovery details stay private on guest requests", async () => {
  const { response, body } = await request("/admin");
  assert.ok(response.headers.get("location")?.includes("/login?next=") || body.includes("NEXT_REDIRECT") && body.includes("/login?next="));
  assert.ok(!body.includes("Last verified") && !body.includes("gospelarrow_operations"));
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
});

test("incomplete error reports are rejected without saving or echoing personal details", async () => {
  const { response, body } = await request("/api/client-errors", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path: "/ignored-report" }),
  });
  assert.equal(response.status, 400);
  assert.ok(!body.includes("ignored-report"));
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
});
