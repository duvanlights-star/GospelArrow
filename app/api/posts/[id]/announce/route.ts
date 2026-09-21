import { NextResponse } from "next/server";
import { announceApprovedPost } from "@/lib/discord/announcements";
import { createClient } from "@/lib/supabase/server";
import { consumeDurableRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest } from "@/lib/security/request";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-site requests are not accepted." }, { status: 403 });

  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const [{ data: active }, { data: isStaff, error: staffError }] = await Promise.all([
    supabase.rpc("is_active_member"),
    supabase.rpc("is_admin_or_moderator"),
  ]);
  if (!active) return NextResponse.json({ error: "Your account cannot announce posts right now." }, { status: 403 });
  if (staffError) return NextResponse.json({ error: "Account permissions are temporarily unavailable." }, { status: 503 });

  const { data: post } = await supabase.from("posts").select("author_id,status").eq("id", id).maybeSingle();
  if (!post || post.status !== "approved") return NextResponse.json({ error: "Only approved posts can be announced." }, { status: 400 });
  if (post.author_id !== user.id && !isStaff) return NextResponse.json({ error: "You are not allowed to announce this post." }, { status: 403 });

  const rateLimit = await consumeDurableRateLimit("discord-announcement-user", user.id, 5, 3600);
  if (rateLimit === "limited") return NextResponse.json({ error: "Too many announcement requests. Please try again later." }, { status: 429 });

  const result = await announceApprovedPost(id);
  return NextResponse.json(result);
}
