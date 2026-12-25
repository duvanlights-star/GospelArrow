import assert from "node:assert/strict";
import test from "node:test";

// Run against a running GospelArrow instance as an anonymous visitor.
const baseUrl = process.env.GOSPEL_ARROW_BASE_URL ?? "http://localhost:3000";

async function read(path, format = "json") {
  let response;
  try {
    response = await fetch(new URL(path, baseUrl), {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    // Keep host configuration, response bodies and member details out of logs.
    assert.fail(`Could not reach ${path}. Check the running app and GOSPEL_ARROW_BASE_URL.`);
  }
  assert.equal(response.status, 200, `${path} returned HTTP ${response.status}`);
  try {
    return await response[format]();
  } catch {
    assert.fail(`Could not read the ${format} response from ${path}.`);
  }
}

test("the app can reach Supabase", async () => {
  const health = await read("/api/health");
  assert.ok(health?.status === "ok" && health.database === "ok", "Database health is degraded.");
});

for (const [type, listing] of [["talent", "talents"], ["testimony", "testimonies"]]) {
  test(`public ${listing} agree with the rendered listing`, async (t) => {
    const [page, html] = await Promise.all([
      read(`/api/public/posts?type=${type}&sort=recent&offset=0`),
      read(`/${listing}`, "text"),
    ]);
    assert.ok(Array.isArray(page?.items) && !page.error, "Expected a public posts response.");
    const { items, hasMore, nextOffset } = page;
    assert.ok(typeof hasMore === "boolean" && nextOffset === items.length && (!hasMore || items.length > 0),
      "Invalid first-page pagination.");
    const noun = items.length === 1 ? type : listing;
    t.diagnostic(`${items.length} public ${noun} seen on the first page. ${hasMore ? "More available." : "No further pages."}`);
    assert.ok(items.every(post => post?.type === type && typeof post.id === "string" && post.id.length > 0
      && typeof post.title === "string" && [post.likes, post.prayers, post.comments].every(Number.isFinite)),
      "Unexpected post type or incomplete public post.");

    // Compare paths in memory. An assertion diff of IDs or HTML would expose user data.
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    const links = [...markup.matchAll(/<a\b[^>]*\shref="(\/(?:talents|testimonies)\/[^"/?#]+)"/gi)].map(match => match[1]);
    const expected = new Set(items.map(post => `/${listing}/${post.id}`));
    assert.ok(expected.size === items.length, "Duplicate posts in the public API.");
    assert.ok(links.length === expected.size && new Set(links).size === links.length && links.every(path => expected.has(path)),
      "The public API and rendered post links differ.");
    for (const [, card] of markup.matchAll(/<a\b[^>]*\shref="\/(?:talents|testimonies)\/[^"/?#]+"[^>]*>([\s\S]*?)<\/a>/gi)) {
      assert.ok(/<h2\b/.test(card), "Each post title should be a second-level heading on its listing.");
    }
    if (!items.length) {
      assert.ok(markup.includes(`No ${listing} have been shared yet.`), "Missing the public empty state.");
    }
  });
}
