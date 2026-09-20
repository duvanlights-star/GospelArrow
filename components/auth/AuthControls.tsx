"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export function AuthControls() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<{ avatar_url: string | null; display_name: string | null; username: string | null; bio: string | null; ministry_area: string | null; growth_goal: string | null; profile_public: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const supabase = createClient();
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        const { data: profileData } = await supabase.from("profiles").select("avatar_url,display_name,username,bio,ministry_area,growth_goal,profile_public").eq("id", currentUser.id).maybeSingle();
        setProfile(profileData);
      } else {
        setProfile(null);
      }
      setLoading(false);
    }
    void loadProfile();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      window.setTimeout(() => void loadProfile(), 0);
    });
    window.addEventListener("gospelarrow-profile-updated", loadProfile);
    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("gospelarrow-profile-updated", loadProfile);
    };
  }, []);
  async function signOut() { await createClient().auth.signOut(); router.push("/"); }
  if (loading) return <div className="h-9 w-20 animate-pulse rounded-lg bg-white/5" />;
  if (!user) return <Link href="/login" className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-black hover:bg-[var(--accent-hover)]">Sign in with Google</Link>;
  const name = profile?.display_name ?? user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email ?? "Member";
  const avatar = profile?.avatar_url ?? user.user_metadata?.avatar_url ?? user.user_metadata?.picture;
  // The account control should always open the member-facing profile first.
  // Profile editing is available from the pencil action on that page.
  const profileHref = `/members/${user.id}` as Route;
  const profileTitle = "View my profile";
  return <div className="flex items-center gap-2"><Link href={profileHref} title={profileTitle} className="flex items-center gap-2 rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-2 py-1.5 text-xs font-semibold hover:border-white/25">{avatar ? <img src={avatar} alt="" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.classList.remove("hidden"); }} className="h-6 w-6 rounded-full" /> : null}<span className={`${avatar ? "hidden" : ""} flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-black`}>{name[0].toUpperCase()}</span><span className="hidden max-w-28 truncate sm:block">{name}</span></Link><button type="button" onClick={signOut} className="rounded-lg border border-white/10 px-2 py-2 text-xs text-[var(--text-secondary)] hover:text-white">Sign out</button></div>;
}
