import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Session refresh only. Each protected page still checks its own access.
export async function proxy(request: NextRequest) {
  const updates: Parameters<SetAllCookies>[0] = [];
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(3000)]);
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        global: {
          fetch: (input, init) => fetch(input, {
            ...init,
            cache: "no-store",
            signal: init?.signal ? AbortSignal.any([signal, init.signal]) : signal,
          }),
        },
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(changes, cacheHeaders) {
            if (signal.aborted) return;
            for (const { name, value, options } of changes) {
              // Expired chunks must disappear from the server render as well as the browser.
              if (!value || options.maxAge === 0) request.cookies.delete(name);
              else request.cookies.set(name, value);
            }
            updates.push(...changes);
            for (const [key, value] of Object.entries(cacheHeaders)) headers.set(key, value);
          },
        },
      },
    );

    // A token refresh may retry internally. Bound the full wait as well as each fetch.
    if (!signal.aborted) {
      const cancelled = new Promise<void>(resolve => signal.addEventListener("abort", () => resolve(), { once: true }));
      await Promise.race([supabase.auth.getUser(), cancelled]);
    }
  } catch {
    // Defer to the page's own access check without clearing a session on a network error.
  }

  // Next snapshots the forwarded request headers when next() is called.
  const response = updates.length ? NextResponse.next({ request }) : NextResponse.next();
  for (const { name, value, options } of updates) response.cookies.set(name, value, options);
  for (const [key, value] of headers) response.headers.set(key, value);
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/profile/:path*", "/settings/:path*", "/submit/:path*", "/my-submissions/:path*"],
};
