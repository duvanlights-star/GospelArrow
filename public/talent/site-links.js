(() => {
  "use strict";
  const current = new URL(window.location.href);
  const integrated = /^\/talent(?:\/|$)/.test(current.pathname);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(current.hostname);
  const parent = new URL("/", current);

  // The integrated page always returns to its own host, never localhost.
  // Only the separate local preview needs Gospel Arrow's development port.
  if (!integrated && local && current.port !== "3000") {
    parent.port = "3000";
  }
  document.querySelectorAll("[data-gospel-arrow-link]").forEach((link) => {
    link.href = parent.href;
  });
})();
