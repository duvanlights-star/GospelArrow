import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimitKey } from "@/lib/security/request";

type RateLimitResult = "allowed" | "limited" | "unavailable";

export async function consumeDurableRateLimit(
  scope: string,
  keyMaterial: string,
  maximumHits: number,
  windowSeconds: number,
  signal?: AbortSignal,
): Promise<RateLimitResult> {
  const keyHash = rateLimitKey(keyMaterial);
  const admin = createAdminClient();
  if (!keyHash || !admin) return "unavailable";

  const query = admin.rpc("consume_api_rate_limit", {
    requested_scope: scope,
    requested_key_hash: keyHash,
    maximum_hits: maximumHits,
    window_seconds: windowSeconds,
  });
  if (signal) query.abortSignal(signal).retry(false);
  const { data, error } = await query;

  if (error) {
    console.warn("[GospelArrow] durable rate limit unavailable", { scope });
    return "unavailable";
  }

  return data === true ? "allowed" : "limited";
}
