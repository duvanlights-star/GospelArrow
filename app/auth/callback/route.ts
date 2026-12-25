import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { safeLoginDestination } from "@/lib/auth/destination";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const cookieStore = await cookies();
  const cookieNext = cookieStore.get("gospelarrow-oauth-next")?.value;
  const next = safeLoginDestination(url.searchParams.get("next") ?? cookieNext);

  const loginUrl = new URL("/login?error=auth", url.origin);
  if (next !== "/") loginUrl.searchParams.set("next", next);
  let destination = loginUrl;
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) destination = new URL(next, url.origin);
  }

  const response = NextResponse.redirect(destination);
  response.cookies.set("gospelarrow-oauth-next", "", { maxAge: 0, path: "/" });
  return response;
}
