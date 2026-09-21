import { createAdminClient } from "@/lib/supabase/admin";
import { siteOrigin } from "@/lib/site-origin";

type AnnouncementResult = { sent: boolean; alreadySent?: boolean; warning?: string };

export async function announceApprovedPost(postId: string): Promise<AnnouncementResult> {
  const admin = createAdminClient();
  if (!admin) return { sent: false, warning: "The server is missing its secure Supabase key, so the Discord announcement was not sent." };

  const { data: settings } = await admin.from("site_settings").select("discord_announcements_enabled").eq("id", 1).maybeSingle();
  if (!settings?.discord_announcements_enabled) return { sent: false };

  const webhookUrl = process.env.DISCORD_ANNOUNCEMENT_WEBHOOK_URL;
  if (!webhookUrl) return { sent: false, warning: "Discord announcements are enabled, but DISCORD_ANNOUNCEMENT_WEBHOOK_URL is not configured." };

  const origin = siteOrigin();
  if (!origin) return { sent: false, warning: "The production site URL is not configured, so the Discord announcement was not sent." };

  const { data: post, error: postError } = await admin.from("posts").select("title,type").eq("id", postId).eq("status", "approved").maybeSingle();
  if (postError || !post) return { sent: false, warning: "The post was approved, but its Discord announcement could not be prepared." };

  const { data: claimToken, error: claimError } = await admin.rpc("claim_discord_announcement", { target_post_id: postId });
  if (claimError) return { sent: false, warning: "The post was approved, but the announcement safety check is unavailable." };
  if (!claimToken) return { sent: false, alreadySent: true };

  const postPath = post.type === "talent" ? "talents" : "testimonies";
  const safeTitle = post.title.replace(/\s+/g, " ").trim().slice(0, 120);
  let sent = false;
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        content: `New GospelArrow ${post.type}: ${safeTitle}\n${origin}/${postPath}/${postId}`,
        allowed_mentions: { parse: [] },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    sent = response.ok;
    return sent ? { sent: true } : { sent: false, warning: "The post was approved, but Discord did not accept the announcement." };
  } catch {
    return { sent: false, warning: "The post was approved, but Discord could not be reached." };
  } finally {
    const { error } = await admin.rpc("complete_discord_announcement", {
      target_post_id: postId,
      claim_token: claimToken,
      was_sent: sent,
    });
    if (error) console.error("[GospelArrow] could not finalize Discord announcement claim", { postId, code: error.code });
  }
}
