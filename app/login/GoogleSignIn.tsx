"use client";

import { useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { createClient } from "@/lib/supabase/client";

export function GoogleSignIn({ destination, failed }: { destination: string; failed: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(failed);

  async function signIn() {
    setLoading(true);
    setError(false);
    try {
      document.cookie = `gospelarrow-oauth-next=${encodeURIComponent(destination)}; Max-Age=600; Path=/; SameSite=Lax`;
      const { error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (!error) return;
    } catch {
      // The visitor can still browse if the browser blocks storage or the request fails.
    }
    setError(true);
    setLoading(false);
  }

  return (
    <>
      <button
        type="button"
        disabled={loading}
        onClick={signIn}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-gray-900 transition hover:bg-[var(--cream)] disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? <><Spinner label="Connecting to Google" /> Connecting…</> : "Continue with Google"}
      </button>
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">Sign-in couldn’t be completed. Try again or visit sign-in help below.</p>}
    </>
  );
}
