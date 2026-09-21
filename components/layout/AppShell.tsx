"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAccountStatus } from "@/lib/account/use-account-status";
import { useState } from "react";
import { ViewTransition } from "react";
import { AuthControls } from "@/components/auth/AuthControls";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { BookIcon, CommunityIcon, HeartIcon, HomeIcon, ListIcon, SparkIcon } from "@/components/ui/Icons";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";

const platformLinks = [
  ["home", "Home", "/"],
  ["learn", "Learn", "/learn"],
  ["talents", "Talents", "/talents"],
  ["testimonies", "Testimonies", "/testimonies"],
  ["community", "Community Forum", "/community"],
  ["news", "Christian News Feed", "/news"],
] as const;

function NavigationIcon({ name }: { name: (typeof platformLinks)[number][0] }) {
  const className = "h-5 w-5";
  if (name === "home") return <HomeIcon className={className} />;
  if (name === "learn") return <BookIcon className={className} />;
  if (name === "talents") return <SparkIcon className={className} />;
  if (name === "testimonies") return <HeartIcon className={className} />;
  if (name === "community") return <CommunityIcon className={className} />;
  return <ListIcon className={className} />;
}

type PageHeader = { eyebrow: string; title: string; description: string };

export function AppShell({ children, pageHeader }: { children: React.ReactNode; pageHeader?: PageHeader }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarPreferenceLoaded, setSidebarPreferenceLoaded] = useState(false);
  const [account, setAccount] = useState<{ id: string; name: string; avatar: string | null; role: "member" | "moderator" | "admin"; accountStatus: "active" | "muted" | "suspended" | "disabled"; suspendedUntil: string | null } | null>(null);
  const [accountLoading, setAccountLoading] = useState(true);

  useEffect(() => {
    const savedPreference = window.localStorage.getItem("gospelarrow-sidebar-collapsed");
    const previousHiddenPreference = window.localStorage.getItem("gospelarrow-sidebar-hidden");
    setSidebarCollapsed(savedPreference === "true" || previousHiddenPreference === "true");
    window.localStorage.removeItem("gospelarrow-sidebar-hidden");
    setSidebarPreferenceLoaded(true);
  }, []);

  useEffect(() => {
    if (sidebarPreferenceLoaded) window.localStorage.setItem("gospelarrow-sidebar-collapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed, sidebarPreferenceLoaded]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [menuOpen]);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const supabase = createClient();
    async function loadAccount() {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;
      if (!user) {
        setAccount(null);
        setAccountLoading(false);
        return;
      }
      const { data: profile } = await supabase.from("profiles").select("display_name,username,avatar_url,role,account_status,suspended_until").eq("id", user.id).maybeSingle();
      setAccount({
        id: user.id,
        name: profile?.display_name || profile?.username || user.user_metadata?.full_name || user.user_metadata?.name || user.email || "Member",
        avatar: profile?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
        role: profile?.role === "admin" || profile?.role === "moderator" ? profile.role : "member",
        accountStatus: profile?.account_status === "muted" || profile?.account_status === "suspended" || profile?.account_status === "disabled" ? profile.account_status : "active",
        suspendedUntil: profile?.suspended_until ?? null,
      });
      setAccountLoading(false);
    }
    void loadAccount();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { window.setTimeout(() => void loadAccount(), 0); });
    window.addEventListener("gospelarrow-profile-updated", loadAccount);
    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("gospelarrow-profile-updated", loadAccount);
    };
  }, []);

  const effectiveStatus = useAccountStatus(account?.accountStatus, account?.suspendedUntil);
  const isStaff = effectiveStatus === "active" && (account?.role === "admin" || account?.role === "moderator");
  const suspensionActive = effectiveStatus === "suspended";
  useEffect(() => {
    if (account?.accountStatus === "suspended" && effectiveStatus === "active") router.refresh();
  }, [account?.accountStatus, effectiveStatus, router]);
  const sectionLabel = pathname === "/" ? "Home" : pathname.split("/")[1]?.replaceAll("-", " ") || "GospelArrow";
  return (
    <div className={`ga-app-shell min-h-screen md:grid ${sidebarCollapsed ? "md:grid-cols-[76px_1fr]" : "md:grid-cols-[248px_1fr]"}`}>
      {menuOpen && <button type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-black/60 md:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[min(280px,calc(100vw-1rem))] flex-col border-r border-white/[0.07] bg-[linear-gradient(180deg,#181d18_0%,#171b17_56%,#131713_100%)] p-5 shadow-[16px_0_50px_rgba(0,0,0,0.14)] transition-[width,transform] duration-300 md:sticky md:top-0 md:h-screen md:min-h-0 md:w-auto md:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"} ${sidebarCollapsed ? "md:p-3" : ""}`}>
        <div className={`mb-10 flex items-center ${sidebarCollapsed ? "md:justify-center" : "justify-between"}`}>
        <Link href="/" title={sidebarCollapsed ? "GospelArrow home" : undefined} className={`flex items-center gap-3 px-2 ${sidebarCollapsed ? "md:px-0" : ""}`}>
          <BrandIcon className="h-10 w-10 shrink-0 rounded-[0.9rem] border border-[#f7d778]/25 shadow-[0_8px_24px_rgba(201,162,39,0.18)]" priority />
          <span className={`text-xl font-extrabold tracking-tight ${sidebarCollapsed ? "md:hidden" : ""}`}>Gospel<span className="text-[var(--accent)]">Arrow</span></span>
        </Link>
        <button type="button" aria-label={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"} title={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"} onClick={() => setSidebarCollapsed((value) => !value)} className="absolute right-[-13px] top-8 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[var(--bg-elevated)] text-[var(--text-secondary)] shadow-lg transition hover:border-[var(--accent)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--accent-hover)] md:inline-flex"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2"><path d={sidebarCollapsed ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6"} strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
        <p className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)] ${sidebarCollapsed ? "md:hidden" : ""}`}>Platform</p>
        <nav aria-label="Primary navigation" className="space-y-1">
          {platformLinks.map(([icon, label, href]) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return <Link key={href} href={href} onClick={() => setMenuOpen(false)} title={sidebarCollapsed ? label : undefined} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${sidebarCollapsed ? "md:min-h-12 md:justify-center md:px-2" : ""} ${active ? "border border-white/[0.07] bg-white/[0.045] text-[var(--accent-hover)] shadow-[inset_3px_0_var(--accent)]" : "border border-transparent text-[var(--text-secondary)] hover:bg-white/[0.035] hover:text-white"}`}><span className={`flex shrink-0 items-center justify-center ${sidebarCollapsed ? "md:h-10 md:w-10" : "h-6 w-5"}`}><NavigationIcon name={icon} /></span><span className={sidebarCollapsed ? "md:hidden" : ""}>{label}</span></Link>
          })}
          {isStaff && <><p className={`mb-3 mt-8 px-3 pt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)] ${sidebarCollapsed ? "md:hidden" : ""}`}>Management</p>
          <Link href="/admin" onClick={() => setMenuOpen(false)} title={sidebarCollapsed ? "Admin Dashboard" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${sidebarCollapsed ? "md:min-h-12 md:justify-center md:px-2" : ""} ${pathname.startsWith("/admin") ? "bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"}`}><span className={`flex shrink-0 items-center justify-center text-lg ${sidebarCollapsed ? "md:h-10 md:w-10 md:text-2xl" : "h-6 w-5"}`}>⚙</span><span className={sidebarCollapsed ? "md:hidden" : ""}>Admin Dashboard</span></Link></>}
        </nav>
        <div className={`mt-auto hidden rounded-xl border border-white/[0.07] bg-black/10 p-3 md:block ${sidebarCollapsed ? "md:p-2" : ""}`}>{accountLoading ? <div className="h-9 animate-pulse rounded-lg bg-white/5" /> : account ? <Link href={`/members/${account.id}`} title={sidebarCollapsed ? `View ${account.name}'s profile` : "View my profile"} className={`flex items-center gap-3 rounded-lg transition hover:bg-white/5 ${sidebarCollapsed ? "md:justify-center" : ""}`}><div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[var(--accent-hover)] to-[#8b6914] text-sm font-bold text-black">{account.avatar ? <img src={account.avatar} alt="" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : account.name.charAt(0).toUpperCase()}</div><div className={`min-w-0 ${sidebarCollapsed ? "md:hidden" : ""}`}><p className="truncate text-xs font-bold">{account.name}</p><p className="text-[10px] capitalize text-[var(--text-muted)]">My Profile · {account.role}</p></div></Link> : <Link href="/login" title={sidebarCollapsed ? "Sign in" : undefined} className={`block text-xs leading-5 text-[var(--text-secondary)] hover:text-white ${sidebarCollapsed ? "md:text-center" : ""}`}>{sidebarCollapsed ? "↪" : "Sign in to share your gifts and join the community."}</Link>}</div>
      </aside>
      <div className="min-w-0">
        <header className={`sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-white/[0.07] bg-[#171b17]/94 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:gap-4 sm:px-5 md:px-8 ${pageHeader ? "md:min-h-[4.75rem]" : ""}`}>
          <div className="flex min-w-0 items-center gap-3"><button type="button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-2.5 py-1.5 text-lg leading-none text-[var(--text-secondary)] hover:text-white md:hidden">☰</button>{pageHeader ? <div className="min-w-0"><p className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{pageHeader.eyebrow}</p><p className="truncate text-sm font-bold md:text-base">{pageHeader.title}</p><p className="hidden max-w-2xl truncate text-xs text-[var(--text-muted)] sm:block">{pageHeader.description}</p></div> : <div><p className="text-sm font-bold capitalize">{sectionLabel}</p><p className="text-xs text-[var(--text-muted)]">{sectionLabel === "home" ? "Discover and share" : sectionLabel === "learn" ? "Grow in faith" : sectionLabel === "community" ? "Live conversation" : sectionLabel === "news" ? "Faith and current events" : "GospelArrow"}</p></div>}</div>
          <div className="flex shrink-0 items-center gap-2">{suspensionActive && <Link href="/profile#account-appeal" title="Your account is suspended. Submit an appeal." aria-label="Your account is suspended. Submit an appeal." className="rounded-lg border border-red-400/35 bg-red-400/10 px-2 py-1.5 text-[10px] font-bold text-red-200 transition hover:border-red-300/60 hover:bg-red-400/15 sm:px-3 sm:text-xs">Suspended · Appeal</Link>}<NotificationBell /><AuthControls /></div>
        </header>
        <main className="mx-auto min-w-0 max-w-[1500px] p-4 pb-32 sm:p-5 md:p-8 md:pb-12"><ViewTransition default="none" enter="page-enter" exit="page-exit"><div key={pathname}>{children}</div></ViewTransition></main><footer className="mx-auto border-t border-white/[0.07] bg-black/10 px-4 py-7 sm:px-5 md:px-8"><div className="flex max-w-5xl flex-col justify-between gap-4 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center"><div><p className="font-bold text-[var(--text-secondary)]">Gospel<span className="text-[var(--accent)]">Arrow</span></p><p className="mt-1">Discover gifts. Share faith. Grow together.</p></div><nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/posting-guide" className="hover:text-white">Posting guide</Link><Link href="/community-guidelines" className="hover:text-white">Community guidelines</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></nav></div></footer>
      </div>
      <nav aria-label="Mobile navigation" className="fixed inset-x-3 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-4 rounded-2xl border border-white/[0.08] bg-[#151915]/97 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl md:hidden">
        {platformLinks.filter(([, , href]) => href === "/" || href === "/learn" || href === "/testimonies" || href === "/community").map(([icon, label, href]) => { const active = href === "/" ? pathname === "/" : pathname.startsWith(href); return <Link key={href} href={href} className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold transition ${active ? "bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"}`}><NavigationIcon name={icon} /><span>{label === "Community Forum" ? "Community" : label}</span></Link>; })}
      </nav>
      <Link href="/submit" aria-label="Create a new GospelArrow post" title="Share a talent or testimony" className="fixed bottom-[calc(5.35rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-[#f8dc82]/30 bg-[var(--accent)] text-2xl font-light text-black shadow-[0_10px_34px_rgba(0,0,0,0.35)] transition hover:scale-105 hover:bg-[var(--accent-hover)] focus-visible:outline-offset-4 sm:right-6 sm:h-14 sm:w-14 sm:text-3xl md:bottom-6 md:z-20">+</Link>
    </div>
  );
}
