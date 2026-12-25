"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Route } from "next";
import { useEffect, useId, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { createClient } from "@/lib/supabase/client";

export function AuthControls({ isStaff = false }: { isStaff?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<{ avatar_url: string | null; display_name: string | null; username: string | null; bio: string | null; ministry_area: string | null; growth_goal: string | null; profile_public: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setMenuOpen(false); }, [pathname, user?.id]);
  useEffect(() => {
    if (!menuOpen) return;
    panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    function closeOutside(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !wrapperRef.current?.contains(event.target)) setMenuOpen(false);
    }
    const closeOnWindowBlur = () => setMenuOpen(false);
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault(); event.stopPropagation();
      setMenuOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape, true);
    window.addEventListener("blur", closeOnWindowBlur);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape, true);
      window.removeEventListener("blur", closeOnWindowBlur);
    };
  }, [menuOpen]);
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
  async function signOut() {
    setSigningOut(true); setSignOutError("");
    try {
      const { error } = await createClient().auth.signOut();
      if (error) { setSignOutError("Could not sign out. Please try again."); return; }
      setMenuOpen(false);
      router.push("/"); router.refresh();
    } catch { setSignOutError("Could not sign out. Please try again."); }
    finally { setSigningOut(false); }
  }
  if (loading) return <div className="h-9 w-20 animate-pulse rounded-lg bg-white/5" />;
  if (!user) return <Link href="/login" aria-label="Sign in with Google" className="whitespace-nowrap rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/25 hover:text-white"><span className="sm:hidden">Sign in</span><span className="hidden sm:inline">Sign in with Google</span></Link>;
  const name = profile?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || user.email || "Member";
  const avatar = profile?.avatar_url ?? user.user_metadata?.avatar_url ?? user.user_metadata?.picture;
  // My profile opens the member-facing page; its pencil action handles editing.
  const profileHref = `/members/${user.id}` as Route;
  const menuLinkClass = "block rounded-lg px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-white/5 hover:text-white";
  return <>
    <NotificationBell key={user.id} userId={user.id} />
    <div ref={wrapperRef} className="relative">
    <button ref={buttonRef} type="button" aria-label={`Account menu for ${name}`} aria-expanded={menuOpen} aria-controls={menuId} onClick={() => setMenuOpen((open) => !open)} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); setMenuOpen(true); } }} className="flex items-center gap-2 rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-2 py-1.5 text-xs font-semibold hover:border-white/25">
      {avatar ? <img src={avatar} alt="" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.classList.remove("hidden"); }} className="h-6 w-6 rounded-full" /> : null}
      <span className={`${avatar ? "hidden" : ""} flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-black`}>{name.charAt(0).toUpperCase()}</span>
      <span className="hidden max-w-28 truncate sm:block">{name}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-3 w-3 fill-none stroke-current transition-transform ${menuOpen ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
    {menuOpen && <div ref={panelRef} id={menuId} className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-5rem)] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-white/15 bg-[var(--bg-secondary)] p-2 shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
      <p className="truncate border-b border-white/10 px-3 py-3 text-xs font-semibold text-[var(--text-muted)]">{name}</p>
      <nav aria-label="Your account" className="py-1">
        <Link href={profileHref} onClick={() => setMenuOpen(false)} className={menuLinkClass}>My profile</Link>
        <Link href="/learn?section=library" onClick={() => setMenuOpen(false)} className={menuLinkClass}>My library</Link>
        <Link href="/my-submissions" onClick={() => setMenuOpen(false)} className={menuLinkClass}>My submissions</Link>
        {isStaff && <Link href="/admin" onClick={() => setMenuOpen(false)} className={menuLinkClass}>Admin dashboard</Link>}
      </nav>
      <div className="border-t border-white/10 pt-1"><button type="button" onClick={() => void signOut()} disabled={signingOut} className={`${menuLinkClass} w-full text-left disabled:opacity-60`}>{signingOut ? "Signing out…" : "Sign out"}</button></div>
      {signOutError && <p role="alert" className="px-3 py-2 text-xs leading-5 text-red-300">{signOutError}</p>}
    </div>}
    </div>
  </>;
}
