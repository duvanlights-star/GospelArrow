import { createClient } from "@/lib/supabase/client";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings";

export async function loadSiteSettings(): Promise<SiteSettings> {
  const { data } = await createClient()
    .from("site_settings")
    .select("require_post_approval,comments_enabled,reactions_enabled,image_uploads_enabled,discord_announcements_enabled,news_feed_enabled")
    .eq("id", 1)
    .maybeSingle();

  return data ? { ...defaultSiteSettings, ...data } : defaultSiteSettings;
}
