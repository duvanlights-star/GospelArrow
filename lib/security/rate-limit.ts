import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimitKey } from "@/lib/security/request";

type RateLimitResult = "allowed" | "limited" | "unavailable";

export async function consumeDurableRateLimit(
  scope: string,
  keyMaterial: string,
  maximumHits: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const keyHash = rateLimitKey(keyMaterial);
  const admin = createAdminClient();
  if (!keyHash || !admin) return "unavailable";

  const { data, error } = await admin.rpc("consume_api_rate_limit", {
    requested_scope: scope,
    requested_key_hash: keyHash,
    maximum_hits: maximumHits,
    window_seconds: windowSeconds,
  });

  if (error) {
    console.warn("[GospelArrow] durable rate limit unavailable", { scope, code: error.code });
    return "unavailable";
  }

  return data === true ? "allowed" : "limited";
}
