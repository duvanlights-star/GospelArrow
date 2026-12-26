const pages = new Set([
  "/", "/about", "/admin", "/admin/settings", "/churches/support", "/community", "/community-guidelines",
  "/contact", "/discover", "/explore", "/faq", "/learn", "/learn/memorise", "/learn/path",
  "/learn/journey", "/learn/review", "/learn/reflections", "/login", "/my-submissions", "/news",
  "/posting-guide", "/privacy", "/profile", "/settings", "/submit", "/talent",
  "/talents", "/terms", "/testimonies", "/today",
]);

function routeTemplate(value: unknown) {
  if (typeof value !== "string") return null;
  const path = value.split(/[?#]/, 1)[0];
  if (pages.has(path)) return path;
  if (/^\/members\/[^/]+\/?$/.test(path)) return "/members/[id]";
  if (/^\/talents\/[^/]+\/?$/.test(path)) return "/talents/[id]";
  if (/^\/testimonies\/[^/]+\/?$/.test(path)) return "/testimonies/[id]";
  return null;
}

// Use the same allowlist before transmission and again at the public endpoint.
// Old clients can send arbitrary messages, stacks and identifiers.
const categories = new Set(["Page rendering error", "Site layout error", "Server rendering error",
  "ChunkLoadError", "TypeError", "ReferenceError", "RangeError", "SyntaxError"]);

export function clientReport(payload: Record<string, unknown>) {
  const digest = typeof payload.digest === "string" && /^\d{1,10}$/.test(payload.digest)
    && Number(payload.digest) <= 4294967295 ? payload.digest : null;
  const message = typeof payload.message === "string" && categories.has(payload.message)
    ? payload.message : digest ? "Server rendering error" : "Page rendering error";
  return { message, path: routeTemplate(payload.path), digest };
}

export function reportRenderingError(error: unknown, scope: "page" | "global") {
  const details = error && typeof error === "object" ? error : {};
  const report = clientReport({
    message: scope === "global" ? "Site layout error" : "name" in details ? details.name : undefined,
    digest: "digest" in details ? details.digest : undefined,
    path: window.location.pathname,
  });
  void fetch("/api/client-errors", {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "omit",
    referrerPolicy: "origin",
    body: JSON.stringify(report),
    keepalive: true,
  }).catch(() => undefined);
}
