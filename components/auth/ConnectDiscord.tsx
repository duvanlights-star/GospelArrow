"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CommunityIcon } from "@/components/ui/Icons";

export function ConnectDiscord({ compact = false }: { compact?: boolean }) {
  const [connected, setConnected] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      setSignedIn(Boolean(user));
      if (user) {
        const { data } = await supabase.auth.getUserIdentities();
        setConnected(Boolean(data?.identities?.some((identity) => identity.provider === "discord")));
      }
      setLoading(false);
    }
    void load();
  }, []);
  async function connect() {
    setMessage("");
    if (!signedIn) {
      setMessage("Sign in with Google first, then connect Discord here.");
      return;
    }
    document.cookie = "gospelarrow-oauth-next=%2Fcommunity; Max-Age=600; Path=/; SameSite=Lax";
    const { error } = await createClient().auth.linkIdentity({ provider: "discord", options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (error) setMessage("Discord could not be connected. Please try again.");
  }
  if (loading) return <div className={`${compact ? "h-8 w-32" : "h-24 w-full"} animate-pulse rounded-xl bg-white/5`} />;
  if (compact) return <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5865f2] text-white"><CommunityIcon className="h-4 w-4" /></span>{connected ? <span className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300">Connected ✓</span> : <button type="button" onClick={connect} className="rounded-lg bg-[#5865f2] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#4752c4]">Connect Discord</button>}{message && <span role="alert" className="text-xs text-red-300">{message}</span>}</div>;
  return <div className="rounded-xl border border-[#5865f2]/30 bg-gradient-to-r from-[#5865f2]/10 to-[var(--bg-secondary)] p-5"><div className="flex items-center gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5865f2] text-white"><CommunityIcon className="h-6 w-6" /></div><div className="min-w-0 flex-1"><h2 className="font-bold">{connected ? "Discord connected" : "Connect your Discord identity"}</h2><p className="mt-1 text-sm text-[var(--text-secondary)]">{connected ? "Your Discord account is linked to your GospelArrow identity." : "Sign in with Google first, then connect Discord so GospelArrow can recognise your linked community identity."}</p></div></div><button type="button" onClick={connect} disabled={connected} className="mt-4 w-full rounded-lg bg-[#5865f2] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#4752c4] disabled:cursor-default disabled:opacity-50">{connected ? "Connected ✓" : "Connect Discord"}</button>{message && <p role="alert" className="mt-4 text-sm text-red-300">{message}</p>}</div>;
}
