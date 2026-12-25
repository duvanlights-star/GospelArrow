import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();
  const json = (payload: Record<string, unknown>, status: number) => Response.json({ ...payload, checkedAt, durationMs: Date.now() - startedAt }, { status, headers: { "cache-control": "no-store" } });
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("site_settings").select("id").eq("id", 1).maybeSingle().retry(false);
    if (error) {
      return json({ status: "degraded", database: "unavailable" }, 503);
    }
    return json({ status: "ok", database: "ok" }, 200);
  } catch {
    return json({ status: "degraded", database: "unavailable" }, 503);
  }
}
