import "server-only";
import { createClient } from "@supabase/supabase-js";

type Health = {
  status: "ok" | "degraded";
  database: "ok" | "unavailable";
  publicPosts: "ok" | "unavailable";
  checkedAt: string;
  durationMs: number;
};

async function probe(): Promise<Health> {
  const start = Date.now();
  const result: Health = {
    status: "degraded",
    database: "unavailable",
    publicPosts: "unavailable",
    checkedAt: new Date(start).toISOString(),
    durationMs: 0,
  };
  try {
    // Always check the public view. A staff session could hide broken guest access.
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
        global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
      },
    );
    const signal = AbortSignal.timeout(3000);
    const [settings, posts] = await Promise.allSettled([
      client.from("site_settings").select("id").eq("id", 1).abortSignal(signal).maybeSingle().retry(false),
      client.from("posts").select("type").eq("status", "approved").limit(1).abortSignal(signal).retry(false),
    ]);
    if (settings.status === "fulfilled" && !settings.value.error && settings.value.data?.id === 1) {
      result.database = "ok";
    }
    if (posts.status === "fulfilled" && !posts.value.error && Array.isArray(posts.value.data)
      && posts.value.data.every(row => row?.type === "talent" || row?.type === "testimony")) {
      result.publicPosts = "ok";
    }
    if (result.database === "ok" && result.publicPosts === "ok") result.status = "ok";
  } catch {
    // Configuration errors also produce an anonymous, degraded health response.
  }
  result.durationMs = Math.max(0, Date.now() - start);
  return result;
}

// Coalesce bursts per server instance, including failures during an outage.
let latest: { expiresAt: number; result: Promise<Health> } | undefined;

export function checkPublicHealth() {
  const now = Date.now();
  if (!latest || now >= latest.expiresAt) latest = { expiresAt: now + 5000, result: probe() };
  return latest.result;
}
