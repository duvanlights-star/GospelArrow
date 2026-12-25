(() => {
  "use strict";
  // Return to the same Gospel Arrow website when served under /talent/.
  // The standalone preview connects to Gospel Arrow's local dev server.
  const integrated = /^\/talent(?:\/|$)/.test(window.location.pathname);
  const parentUrl = integrated ? new URL("/", window.location.href).href : "http://localhost:3000/";
  document.querySelectorAll("[data-gospel-arrow-link]").forEach((link) => {
    link.href = parentUrl;
  });
})();
