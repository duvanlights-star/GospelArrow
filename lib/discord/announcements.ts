import { createClient } from "@/lib/supabase/server";

type AnnouncementResult = { sent: boolean; warning?: string };

export async function announceApprovedPost(postId: string, origin: string): Promise<AnnouncementResult> {
  const supabase = await createClient();
  const { data: settings } = await supabase.from("site_settings").select("discord_announcements_enabled").eq("id", 1).maybeSingle();
  if (!settings?.discord_announcements_enabled) return { sent: false };

  const webhookUrl = process.env.DISCORD_ANNOUNCEMENT_WEBHOOK_URL;
  if (!webhookUrl) return { sent: false, warning: "Discord announcements are enabled, but DISCORD_ANNOUNCEMENT_WEBHOOK_URL is not configured." };

  const { data: post, error: postError } = await supabase.from("posts").select("title,type,description").eq("id", postId).eq("status", "approved").maybeSingle();
  if (postError || !post) return { sent: false, warning: "The post was approved, but its Discord announcement could not be prepared." };

  const postPath = post.type === "talent" ? "talents" : "testimonies";
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        content: `New GospelArrow ${post.type}: ${post.title}\n${origin}/${postPath}/${postId}`,
        allowed_mentions: { parse: [] },
      }),
      cache: "no-store",
    });
    return response.ok ? { sent: true } : { sent: false, warning: "The post was approved, but Discord did not accept the announcement." };
  } catch {
    return { sent: false, warning: "The post was approved, but Discord could not be reached." };
  }
}
