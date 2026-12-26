"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAccountStatus } from "@/lib/account/use-account-status";
import { useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import { AuthControls } from "@/components/auth/AuthControls";
import { AccessibilityButton } from "@/components/layout/Accessibility";
import { BookIcon, Globe, CommunityIcon, HomeIcon, SparkIcon } from "@/components/ui/Icons";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { StaffContext, useShellAccount } from "@/components/auth/useShellAccount";
import { useDialogFocus } from "@/lib/use-dialog-focus";

const platformLinks = [
  ["home", "Home", "/"],
  ["discover", "Discover", "/discover"],
  ["learn", "Learn", "/learn"],
  ["community", "Community", "/community"],
] as const;

const mobileLinks = [platformLinks[0], platformLinks[1], ["today", "My Day", "/today"], platformLinks[2], platformLinks[3]] as const;

function NavigationIcon({ name }: { name: (typeof mobileLinks)[number][0] }) {
  if (name === "today") return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" className="size-5">
    <path d="M2 17h20M6 21h12m-12-4a6 6 0 0 1 12 0M12 3v4M2 9l2.5 2M22 9l-2.5 2M6 5l1 2M18 5l-1 2"/>
  </svg>;
  const className = "h-5 w-5";
  if (name === "home") return <HomeIcon className={className} />;
  if (name === "learn") return <BookIcon className={className} />;
  if (name === "discover") return <SparkIcon className={className} />;
  return <CommunityIcon className={className} />;
}

function isNavigationActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  const sections = href === "/learn" ? ["/learn", "/courses", "/discipleship", "/family", "/explore", "/study-tools", "/journal"]
    : href === "/community" ? ["/community", "/churches", "/mentorship", "/community-guidelines"]
    : href === "/discover" ? ["/discover", "/talents", "/testimonies", "/news"] : [href];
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
  const account = useShellAccount();
  const profile = account?.profile;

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

  const effectiveStatus = useAccountStatus(profile?.account_status, profile?.suspended_until);
  const isStaff = effectiveStatus === "active" && (profile?.role === "admin" || profile?.role === "moderator");
  const suspensionActive = effectiveStatus === "suspended";
  useEffect(() => {
    if (profile?.account_status === "suspended" && effectiveStatus === "active") router.refresh();
  }, [profile?.account_status, effectiveStatus, router]);
  const sectionKey = pathname.split("/")[1] ?? "";
  const sectionLabels: Record<string, string> = { "study-tools": "Bible study tools", "": "Home", discover: "Discover", learn: "Learn", community: "Community", talents: "Talent showcase", testimonies: "Testimonies", news: "Christian News Feed", "my-submissions": "My submissions", faq: "Help & FAQ" };
  const sectionLabel = sectionLabels[sectionKey] ?? sectionKey.replaceAll("-", " ");
  const sectionDescriptions: Record<string, string> = { "study-tools": "Search and compare", family: "Study Scripture at home", "": "Welcome to GospelArrow", discover: "Gifts, stories, and news", gospel: "Read in six languages", discipleship: "Study together in six languages", churches: "Plan a shared Bible study", courses: "Read, practise and review", mentorship: "Prepare a conversation", learn: "Grow in faith", community: "Conversation and encouragement" };
  const showDiscoverBackLink = ["/talents", "/testimonies", "/news"].includes(pathname);
  return (
    <div className={`ga-app-shell min-h-screen md:grid ${sidebarCollapsed ? "md:grid-cols-[76px_1fr]" : "md:grid-cols-[248px_1fr]"}`}>
      <a href="#main-content" inert={menuOpen} className="sr-only z-[100] rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {menuOpen && <button type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-black/60 md:hidden" />}
      <aside ref={navigationRef} id="primary-navigation-panel" role={menuOpen ? "dialog" : undefined} aria-modal={menuOpen || undefined} aria-label={menuOpen ? "Site navigation" : undefined} tabIndex={-1} className={`fixed inset-y-0 left-0 z-40 flex w-[min(280px,calc(100vw-1rem))] flex-col overflow-y-auto border-r border-white/[0.07] bg-[linear-gradient(180deg,#181d18_0%,#171b17_56%,#131713_100%)] p-5 shadow-[16px_0_50px_rgba(0,0,0,0.14)] transition-[width,transform] duration-300 md:visible md:sticky md:top-0 md:h-screen md:min-h-0 md:w-auto md:translate-x-0 md:overflow-visible ${menuOpen ? "visible translate-x-0" : "invisible -translate-x-full"} ${sidebarCollapsed ? "md:p-3" : ""}`}>
        <div className={`mb-8 flex shrink-0 items-center justify-between ${sidebarCollapsed ? "md:justify-center" : ""}`}>
        <Link href="/" aria-label="GospelArrow home" title={sidebarCollapsed ? "GospelArrow home" : undefined} className="flex min-w-0 items-center gap-2">
          <BrandIcon className="size-[38px] shrink-0 rounded-[0.9rem] border border-[#f7d778]/25 shadow-[0_8px_24px_rgba(201,162,39,0.18)]" priority />
          <span className={`truncate text-[19px] font-extrabold tracking-tight ${sidebarCollapsed ? "md:hidden" : ""}`}>Gospel<span className="text-[var(--accent)]">Arrow</span></span>
        </Link>
        <button type="button" aria-label="Close navigation" onClick={closeMenu} className="rounded-lg border border-white/15 px-3 py-2 text-lg text-[var(--text-secondary)] md:hidden">×</button>
        <button type="button" aria-label={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"} title={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"} onClick={() => setSidebarCollapsed((value) => !value)} className="absolute right-[-13px] top-8 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[var(--bg-elevated)] text-[var(--text-secondary)] shadow-lg transition hover:border-[var(--accent)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--accent-hover)] md:inline-flex"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2"><path d={sidebarCollapsed ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6"} strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
        <nav aria-label="Primary navigation" className="-mx-1.5 shrink-0 space-y-1 px-1.5 py-1.5 md:min-h-0 md:shrink md:overflow-y-auto">
          {platformLinks.map(([icon, label, href]) => {
            const active = isNavigationActive(pathname, href);
            return <Link key={href} href={href} onClick={closeMenu} aria-label={label} aria-current={pathname === href ? "page" : active ? "true" : undefined} title={sidebarCollapsed ? label : undefined} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${sidebarCollapsed ? "md:min-h-12 md:justify-center md:px-2" : ""} ${active ? "border border-white/[0.07] bg-white/[0.045] text-[var(--accent-hover)] shadow-[inset_3px_0_var(--accent)]" : "border border-transparent text-[var(--text-secondary)] hover:bg-white/[0.035] hover:text-white"}`}><span className="flex h-6 w-5 shrink-0 items-center justify-center"><NavigationIcon name={icon} /></span><span className={sidebarCollapsed ? "md:hidden" : ""}>{label}</span></Link>
          })}
          <div className="space-y-2 pt-3">
            <Link href="/today" onClick={closeMenu} prefetch={false} aria-label="My Day with God"
              aria-current={pathname === "/today" ? "page" : undefined} title={sidebarCollapsed ? "My Day with God" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] px-3 py-2 text-sm font-bold text-[var(--teal)] hover:border-current aria-[current=page]:border-current ${sidebarCollapsed ? "md:justify-center md:px-1" : ""}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="size-5 shrink-0">
                <path d="M2 17h20M6 17a6 6 0 0 1 12 0M12 3v3M4 8l2 2m12 0 2-2M6 21h12" />
              </svg>
              <span className={sidebarCollapsed ? "md:hidden" : ""}>My Day with God</span>
            </Link>
            <Link href="/gospel" onClick={closeMenu} prefetch={false}
              aria-current={pathname === "/gospel" ? "page" : undefined} aria-label="Gospel in 6 languages"
              title={sidebarCollapsed ? "Gospel in 6 languages" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/[.075] px-3 py-2.5 text-sm font-semibold text-[var(--accent-hover)] hover:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] ${sidebarCollapsed ? "md:justify-center md:px-1" : ""}`}>
              <Globe />
              <span className={sidebarCollapsed ? "md:hidden" : "text-balance"}>Gospel in 6 languages</span>
            </Link>
          </div>
        </nav>
      </aside>
      <div className="min-w-0" inert={menuOpen}>
        <header className={`sticky top-0 z-20 flex min-h-14 items-center justify-between gap-1.5 min-[400px]:gap-2 border-b border-white/[0.07] bg-[#171b17]/94 px-2.5 min-[400px]:px-4 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:gap-4 sm:px-5 md:px-8 md:py-2 ${pageHeader ? "md:min-h-[4.75rem]" : "md:min-h-16"}`}>
          <div className="flex min-w-0 items-center gap-3"><button ref={menuButtonRef} type="button" aria-label="Open navigation" aria-controls="primary-navigation-panel" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="inline-flex size-[44px] shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[var(--bg-tertiary)] text-lg leading-none text-[var(--text-secondary)] hover:text-white md:hidden">☰</button>{pageHeader ? <div className="hidden min-w-0 min-[480px]:block"><p className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{pageHeader.eyebrow}</p><p className="truncate text-sm font-bold md:text-base">{pageHeader.title}</p><p className="hidden max-w-2xl truncate text-xs text-[var(--text-muted)] sm:block">{pageHeader.description}</p></div> : <div className="hidden min-w-0 min-[480px]:block"><p className="truncate text-sm font-bold capitalize">{sectionLabel}</p><p className="truncate text-xs text-[var(--text-muted)]">{sectionDescriptions[sectionKey] ?? "GospelArrow"}</p></div>}</div>
          <div className="flex shrink-0 items-center gap-1.5 min-[400px]:gap-2">
            <AccessibilityButton />
            <Link href="/submit" aria-label="Share a talent or testimony" title="Share a talent or testimony"
              className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-black transition hover:bg-[var(--accent-hover)] sm:px-4 ${account ? "max-[400px]:w-[44px] max-[400px]:px-0" : ""}`}>
              <span aria-hidden="true" className={account ? "max-[400px]:text-xl" : undefined}>+</span>
              <span className={account ? "max-[400px]:sr-only" : undefined}>Share</span>
            </Link>
            <AuthControls key={account?.user.id} account={account} isStaff={isStaff} />
          </div>
        </header>
        <nav aria-label="Mobile navigation" className="grid grid-cols-[1fr_1fr_1fr_1fr_1.25fr] gap-0.5 border-b border-white/10 bg-[#151915] px-1 py-1 md:hidden print:hidden">
          {mobileLinks.map(([icon, label, href]) => {
            const active = isNavigationActive(pathname, href);
            return <Link key={href} href={href} aria-current={pathname === href ? "page" : active ? "true" : undefined}
              prefetch={href === "/today" ? false : null}
              className={`flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-center text-[clamp(10px,0.6875rem,3.5vw)] font-semibold [overflow-wrap:anywhere] transition ${active ? "bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"}`}>
              <NavigationIcon name={icon} /><span>{label}</span>
            </Link>;
          })}
        </nav>
        {suspensionActive && <p role="status" className="border-b border-red-400/20 bg-red-400/10 px-4 py-3 text-xs leading-6 text-red-200 md:px-8">Your account is suspended. <Link href="/profile#account-appeal" className="font-semibold underline underline-offset-4">View your restriction and appeal options</Link>.</p>}
        <main id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-[1500px] scroll-mt-24 p-4 sm:p-5 md:p-8">
          {showDiscoverBackLink && <Link href="/discover" className="mb-5 inline-block text-xs font-semibold text-[var(--text-secondary)] hover:text-white">← Back to Discover</Link>}
          <StaffContext.Provider value={isStaff}>
            <ViewTransition default="none" enter="page-enter" exit="page-exit"><div key={pathname}>{children}</div></ViewTransition>
          </StaffContext.Provider>
        </main>
        <footer className="mx-auto border-t border-white/[0.07] bg-black/10 px-4 py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] text-xs text-[var(--text-muted)] sm:px-5 md:px-8 md:pb-7">
          <div className="flex max-w-5xl flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div><p className="font-bold text-[var(--text-secondary)]">Gospel<span className="text-[var(--accent)]">Arrow</span></p><p className="mt-1">Discover gifts. Share faith. Grow together.</p></div>
            <nav aria-label="Footer navigation" className="space-y-3">
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href="/gospel" prefetch={false} className="font-semibold text-[var(--accent-hover)] hover:underline">Gospel in 6 languages</Link>
                <Link href="/discipleship" prefetch={false} className="hover:text-white">Global discipleship</Link>
                <Link href="/churches" prefetch={false} className="hover:text-white">Church partnerships</Link>
                <Link href="/study-tools" prefetch={false} className="hover:text-white">Bible study tools</Link>
                <Link href="/family" prefetch={false} className="hover:text-white">Family Bible time</Link>
                <Link href="/churches/leadership" prefetch={false} className="hover:text-white">Church leadership</Link>
                <Link href="/courses" prefetch={false} className="hover:text-white">Bible courses</Link>
                <Link href="/mentorship" prefetch={false} className="hover:text-white">Mentorship</Link>
                <Link href="/churches/leaders" prefetch={false} className="hover:text-white">Leader resources</Link>
                <Link href="/about" className="hover:text-white">About</Link><Link href="/faq" className="hover:text-white">Help &amp; FAQ</Link><Link href="/contact" className="hover:text-white">Contact</Link><a href="/talent" className="hover:text-white">Talent Rise preview</a>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/posting-guide" className="hover:text-white">Posting guide</Link><Link href="/community-guidelines" className="hover:text-white">Community guidelines</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></div>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}
