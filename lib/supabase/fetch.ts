const SUPABASE_REQUEST_TIMEOUT_MS = 5000;

export const fetchWithTimeout: typeof fetch = (input, init) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SUPABASE_REQUEST_TIMEOUT_MS);
  const forwardAbort = () => controller.abort();

  if (init?.signal) {
    if (init.signal.aborted) controller.abort();
    else init.signal.addEventListener("abort", forwardAbort, { once: true });
  }

  const url = input instanceof Request ? input.url : String(input);
  const privateEntry = /\/rest\/v1\/prayer_entries(?:[/?]|$)/.test(url);
  return fetch(input, { ...init, ...(privateEntry && { cache: "no-store" }), signal: controller.signal }).finally(() => {
    clearTimeout(timeout);
    init?.signal?.removeEventListener("abort", forwardAbort);
  });
};
