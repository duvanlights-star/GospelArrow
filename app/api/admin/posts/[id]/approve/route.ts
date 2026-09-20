import { NextResponse } from "next/server";
import { announceApprovedPost } from "@/lib/discord/announcements";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const { data: canReview, error: permissionError } = await supabase.rpc("has_staff_permission", { requested_permission: "review_submissions" });
  if (permissionError) return NextResponse.json({ error: "Moderator permissions are not available. Ask an administrator to check the database setup." }, { status: 503 });
  if (!canReview) return NextResponse.json({ error: "You have not been assigned permission to review pending submissions." }, { status: 403 });

  const { data, error } = await supabase.from("posts").update({ status: "approved", revision_state: "none" }).eq("id", id).eq("status", "pending").select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "The post could not be approved." }, { status: 404 });

  const announcement = await announceApprovedPost(id, new URL(request.url).origin);
  return NextResponse.json({ approved: true, warning: announcement.warning ?? null });
}
