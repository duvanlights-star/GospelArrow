import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serverKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serverKey) return null;

  return createClient(url, serverKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) => {
        // Error ingestion supplies one shorter deadline across both writes.
        const signal = init?.signal ?? AbortSignal.timeout(5000);
        return fetch(input, { ...init, signal, cache: "no-store" });
      },
    },
  });
}
