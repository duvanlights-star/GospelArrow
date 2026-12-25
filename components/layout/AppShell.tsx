"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAccountStatus } from "@/lib/account/use-account-status";
import { useCallback, useRef, useState } from "react";
import { ViewTransition } from "react";
import { AuthControls } from "@/components/auth/AuthControls";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { BookIcon, CommunityIcon, HomeIcon, SparkIcon } from "@/components/ui/Icons";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";
import { useDialogFocus } from "@/lib/use-dialog-focus";

const platformLinks = [
  ["home", "Home", "/"],
  ["discover", "Discover", "/discover"],
  ["learn", "Learn", "/learn"],
  ["community", "Community", "/community"],
] as const;

function NavigationIcon({ name }: { name: (typeof platformLinks)[number][0] }) {
  const className = "h-5 w-5";
  if (name === "home") return <HomeIcon className={className} />;
  if (name === "learn") return <BookIcon className={className} />;
  if (name === "discover") return <SparkIcon className={className} />;
  return <CommunityIcon className={className} />;
}

function isNavigationActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  const sections = href === "/discover" ? ["/discover", "/talents", "/testimonies", "/news"] : [href];
  return sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
}

type PageHeader = { eyebrow: string; title: string; description: string };

export function AppShell({ children, pageHeader }: { children: React.ReactNode; pageHeader?: PageHeader }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useDialogFocus<HTMLElement>(menuOpen, closeMenu, menuButtonRef);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarPreferenceLoaded, setSidebarPreferenceLoaded] = useState(false);
  const [account, setAccount] = useState<{ role: "member" | "moderator" | "admin"; accountStatus: "active" | "muted" | "suspended" | "disabled"; suspendedUntil: string | null } | null>(null);

  useEffect(() => {
    try {
      const savedPreference = window.localStorage.getItem("gospelarrow-sidebar-collapsed");
      const previousHiddenPreference = window.localStorage.getItem("gospelarrow-sidebar-hidden");
      setSidebarCollapsed(savedPreference === "true" || previousHiddenPreference === "true");
      window.localStorage.removeItem("gospelarrow-sidebar-hidden");
      setSidebarPreferenceLoaded(true);
    } catch {
      // Navigation still works for visitors who block browser storage.
    }
  }, []);

  useEffect(() => {
    if (!sidebarPreferenceLoaded) return;
    try {
      window.localStorage.setItem("gospelarrow-sidebar-collapsed", String(sidebarCollapsed));
    } catch {
      setSidebarPreferenceLoaded(false);
    }
  }, [sidebarCollapsed, sidebarPreferenceLoaded]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const supabase = createClient();
    async function loadAccount() {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;
      if (!user) {
        setAccount(null);
        return;
      }
      const { data: profile } = await supabase.from("profiles").select("role,account_status,suspended_until").eq("id", user.id).maybeSingle();
      setAccount({
        role: profile?.role === "admin" || profile?.role === "moderator" ? profile.role : "member",
        accountStatus: profile?.account_status === "muted" || profile?.account_status === "suspended" || profile?.account_status === "disabled" ? profile.account_status : "active",
        suspendedUntil: profile?.suspended_until ?? null,
      });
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
  const sectionKey = pathname.split("/")[1] ?? "";
  const sectionLabels: Record<string, string> = { "": "Home", discover: "Discover", learn: "Learn", community: "Community", talents: "Talent showcase", testimonies: "Testimonies", news: "Christian News Feed", "my-submissions": "My submissions", faq: "Help & FAQ" };
  const sectionLabel = sectionLabels[sectionKey] ?? sectionKey.replaceAll("-", " ");
  const sectionDescriptions: Record<string, string> = { "": "Welcome to GospelArrow", discover: "Gifts, stories, and news", learn: "Grow in faith", community: "Conversation and encouragement" };
  const showDiscoverBackLink = ["/talents", "/testimonies", "/news"].includes(pathname);
  return (
    <div className={`ga-app-shell min-h-screen md:grid ${sidebarCollapsed ? "md:grid-cols-[76px_1fr]" : "md:grid-cols-[248px_1fr]"}`}>
      <a href="#main-content" inert={menuOpen} className="sr-only z-[100] rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {menuOpen && <button type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-black/60 md:hidden" />}
      <aside ref={navigationRef} id="primary-navigation-panel" role={menuOpen ? "dialog" : undefined} aria-modal={menuOpen || undefined} aria-label={menuOpen ? "Site navigation" : undefined} tabIndex={-1} className={`fixed inset-y-0 left-0 z-40 flex w-[min(280px,calc(100vw-1rem))] flex-col overflow-y-auto border-r border-white/[0.07] bg-[linear-gradient(180deg,#181d18_0%,#171b17_56%,#131713_100%)] p-5 shadow-[16px_0_50px_rgba(0,0,0,0.14)] transition-[width,transform] duration-300 md:visible md:sticky md:top-0 md:h-screen md:min-h-0 md:w-auto md:translate-x-0 md:overflow-visible ${menuOpen ? "visible translate-x-0" : "invisible -translate-x-full"} ${sidebarCollapsed ? "md:p-3" : ""}`}>
        <div className={`mb-10 flex items-center ${sidebarCollapsed ? "md:justify-center" : "justify-between"}`}>
        <Link href="/" title={sidebarCollapsed ? "GospelArrow home" : undefined} className={`flex items-center gap-3 px-2 ${sidebarCollapsed ? "md:px-0" : ""}`}>
          <BrandIcon className="h-10 w-10 shrink-0 rounded-[0.9rem] border border-[#f7d778]/25 shadow-[0_8px_24px_rgba(201,162,39,0.18)]" priority />
          <span className={`text-xl font-extrabold tracking-tight ${sidebarCollapsed ? "md:hidden" : ""}`}>Gospel<span className="text-[var(--accent)]">Arrow</span></span>
        </Link>
        <button type="button" aria-label="Close navigation" onClick={closeMenu} className="rounded-lg border border-white/15 px-3 py-2 text-lg text-[var(--text-secondary)] md:hidden">×</button>
        <button type="button" aria-label={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"} title={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"} onClick={() => setSidebarCollapsed((value) => !value)} className="absolute right-[-13px] top-8 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[var(--bg-elevated)] text-[var(--text-secondary)] shadow-lg transition hover:border-[var(--accent)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--accent-hover)] md:inline-flex"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2"><path d={sidebarCollapsed ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6"} strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
        <nav aria-label="Primary navigation" className="space-y-1">
          {platformLinks.map(([icon, label, href]) => {
            const active = isNavigationActive(pathname, href);
            return <Link key={href} href={href} onClick={closeMenu} aria-label={label} aria-current={pathname === href ? "page" : active ? "true" : undefined} title={sidebarCollapsed ? label : undefined} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${sidebarCollapsed ? "md:min-h-12 md:justify-center md:px-2" : ""} ${active ? "border border-white/[0.07] bg-white/[0.045] text-[var(--accent-hover)] shadow-[inset_3px_0_var(--accent)]" : "border border-transparent text-[var(--text-secondary)] hover:bg-white/[0.035] hover:text-white"}`}><span className={`flex shrink-0 items-center justify-center ${sidebarCollapsed ? "md:h-10 md:w-10" : "h-6 w-5"}`}><NavigationIcon name={icon} /></span><span className={sidebarCollapsed ? "md:hidden" : ""}>{label}</span></Link>
          })}
        </nav>
      </aside>
      <div className="min-w-0" inert={menuOpen}>
        <header className={`sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-white/[0.07] bg-[#171b17]/94 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:gap-4 sm:px-5 md:px-8 ${pageHeader ? "md:min-h-[4.75rem]" : ""}`}>
          <div className="flex min-w-0 items-center gap-3"><button ref={menuButtonRef} type="button" aria-label="Open navigation" aria-controls="primary-navigation-panel" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-2.5 py-1.5 text-lg leading-none text-[var(--text-secondary)] hover:text-white md:hidden">☰</button>{pageHeader ? <div className="hidden min-w-0 min-[480px]:block"><p className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{pageHeader.eyebrow}</p><p className="truncate text-sm font-bold md:text-base">{pageHeader.title}</p><p className="hidden max-w-2xl truncate text-xs text-[var(--text-muted)] sm:block">{pageHeader.description}</p></div> : <div className="hidden min-w-0 min-[480px]:block"><p className="truncate text-sm font-bold capitalize">{sectionLabel}</p><p className="truncate text-xs text-[var(--text-muted)]">{sectionDescriptions[sectionKey] ?? "GospelArrow"}</p></div>}</div>
          <div className="flex shrink-0 items-center gap-2"><Link href="/submit" aria-label="Share a talent or testimony" className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-black transition hover:bg-[var(--accent-hover)] sm:px-4"><span aria-hidden="true" className="mr-1">+</span>Share</Link><NotificationBell /><AuthControls isStaff={isStaff} /></div>
        </header>
        {suspensionActive && <p role="status" className="border-b border-red-400/20 bg-red-400/10 px-4 py-3 text-xs leading-6 text-red-200 md:px-8">Your account is suspended. <Link href="/profile#account-appeal" className="font-semibold underline underline-offset-4">View your restriction and appeal options</Link>.</p>}
        <main id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-[1500px] scroll-mt-24 p-4 sm:p-5 md:p-8">
          {showDiscoverBackLink && <Link href="/discover" className="mb-5 inline-block text-xs font-semibold text-[var(--text-secondary)] hover:text-white">← Back to Discover</Link>}
          <ViewTransition default="none" enter="page-enter" exit="page-exit"><div key={pathname}>{children}</div></ViewTransition>
        </main>
        <footer className="mx-auto border-t border-white/[0.07] bg-black/10 px-4 py-7 pb-28 text-xs text-[var(--text-muted)] sm:px-5 md:px-8 md:pb-7">
          <div className="flex max-w-5xl flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div><p className="font-bold text-[var(--text-secondary)]">Gospel<span className="text-[var(--accent)]">Arrow</span></p><p className="mt-1">Discover gifts. Share faith. Grow together.</p></div>
            <nav aria-label="Footer navigation" className="space-y-3">
              <div className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/about" className="hover:text-white">About</Link><Link href="/faq" className="hover:text-white">Help &amp; FAQ</Link><Link href="/contact" className="hover:text-white">Contact</Link><a href="/talent" className="hover:text-white">Talent Rise preview</a></div>
              <div className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/posting-guide" className="hover:text-white">Posting guide</Link><Link href="/community-guidelines" className="hover:text-white">Community guidelines</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></div>
            </nav>
          </div>
        </footer>
      </div>
      <nav aria-label="Mobile navigation" inert={menuOpen} className="fixed inset-x-3 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-4 rounded-2xl border border-white/[0.08] bg-[#151915]/97 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl md:hidden">
        {platformLinks.map(([icon, label, href]) => { const active = isNavigationActive(pathname, href); return <Link key={href} href={href} aria-current={pathname === href ? "page" : active ? "true" : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold transition ${active ? "bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "text-[var(--text-muted)] hover:bg-white/5 hover:text-white"}`}><NavigationIcon name={icon} /><span>{label}</span></Link>; })}
      </nav>
    </div>
  );
}
