import "server-only";
import { createClient } from "@/lib/supabase/server";
import { normalizePublicInfo, publicInfoColumns, type SitePublicInfo } from "@/lib/site-public-info";

export async function loadSitePublicInfo(client?: Awaited<ReturnType<typeof createClient>>) {
  const supabase = client ?? await createClient();
  const { data, error } = await supabase.from("site_public_info").select(publicInfoColumns).eq("id", 1).maybeSingle().retry(false);
  // Public pages remain readable while the additive migration is outstanding.
  return { info: normalizePublicInfo(data as Partial<SitePublicInfo> | null), available: !error && Boolean(data) };
}
