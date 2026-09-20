import { NextResponse } from "next/server";
import { announceApprovedPost } from "@/lib/discord/announcements";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const { data: post } = await supabase.from("posts").select("author_id,status").eq("id", id).maybeSingle();
  if (!post || post.status !== "approved") return NextResponse.json({ error: "Only approved posts can be announced." }, { status: 400 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const isStaff = profile?.role === "admin" || profile?.role === "moderator";
  if (post.author_id !== user.id && !isStaff) return NextResponse.json({ error: "You are not allowed to announce this post." }, { status: 403 });

  const result = await announceApprovedPost(id, new URL(request.url).origin);
  return NextResponse.json(result);
}
