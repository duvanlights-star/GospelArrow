"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";
import { BrandIcon } from "@/components/ui/BrandIcon";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("reason");
    if (reason) setError(`Google sign-in could not be completed: ${reason}`);
  }, []);

  function closeLogin() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  async function signInWithGoogle() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const next = new URLSearchParams(window.location.search).get("next") || "/";
    document.cookie = `gospelarrow-oauth-next=${encodeURIComponent(next)}; Max-Age=600; Path=/; SameSite=Lax`;
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (signInError) { setError(signInError.message); setLoading(false); }
  }

  return <main onPointerDown={(event) => { if (event.target === event.currentTarget) closeLogin(); }} className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-primary)] p-4 sm:p-6"><div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=82')] bg-cover bg-center opacity-20" /><div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#111710]/95 via-[#111710]/80 to-[#3c321c]/65" /><section className="relative grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/15 bg-[var(--bg-secondary)]/95 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl md:grid-cols-[0.9fr_1.1fr]"><div className="relative hidden min-h-[540px] overflow-hidden md:block"><div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=88')] bg-cover bg-center" /><div className="absolute inset-0 bg-gradient-to-t from-[#1b211a] via-[#1b211a]/25 to-transparent" /><div className="absolute inset-x-0 bottom-0 p-8"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-hover)]">A community of faith</p><p className="ga-display mt-3 text-3xl leading-tight text-white">Bring your story. Discover your purpose. Grow alongside others.</p></div></div><div className="relative p-7 sm:p-9 md:p-10"><button type="button" aria-label="Close sign-in page" title="Close" onClick={closeLogin} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-3xl leading-none text-[var(--text-muted)] transition hover:bg-white/10 hover:text-white">×</button><BrandIcon className="h-14 w-14 rounded-2xl border border-[#f7d778]/25 shadow-[0_8px_24px_var(--accent-glow)]" priority /><p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Welcome back</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Sign in to GospelArrow</h1><p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">Share your gifts, encourage others, and join meaningful fellowship with one secure account.</p><div className="mt-6 space-y-2 text-sm text-[var(--text-secondary)]"><p className="flex items-center gap-2"><span className="text-[var(--teal)]">✓</span> Join Fellowship Chat</p><p className="flex items-center gap-2"><span className="text-[var(--teal)]">✓</span> Submit talents and testimonies</p><p className="flex items-center gap-2"><span className="text-[var(--teal)]">✓</span> Save your community profile</p></div><button type="button" onClick={signInWithGoogle} disabled={loading} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 font-bold text-gray-900 shadow-[0_10px_28px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:bg-[#fffaf0] disabled:cursor-wait disabled:opacity-60">{loading ? <><Spinner label="Connecting to Google" /> Connecting...</> : "Continue with Google"}</button>{error && <p role="alert" className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}<p className="mt-6 text-xs leading-5 text-[var(--text-muted)]">One Google sign-in gives you access to the website chat and the rest of GospelArrow. Discord remains optional.</p></div></section></main>;
}
