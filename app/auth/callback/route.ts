import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const providerError = url.searchParams.get("error_description") ?? url.searchParams.get("error");
  const cookieStore = await cookies();
  const cookieNext = cookieStore.get("gospelarrow-oauth-next")?.value;
  const rawNext = url.searchParams.get("next") ?? cookieNext ?? "/";
  let requestedNext = "/";
  try { requestedNext = decodeURIComponent(rawNext); } catch { requestedNext = "/"; }
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/";

  let exchangeError: string | null = null;
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(next, url.origin));
      response.cookies.set("gospelarrow-oauth-next", "", { maxAge: 0, path: "/" });
      return response;
    }
    exchangeError = error?.message ?? null;
  }

  const loginUrl = new URL("/login?error=auth", url.origin);
  const reason = (providerError ?? exchangeError)?.slice(0, 180);
  if (reason) loginUrl.searchParams.set("reason", reason);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.set("gospelarrow-oauth-next", "", { maxAge: 0, path: "/" });
  return response;
}
