"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "@/lib/use-dialog-focus";

type LeaveTarget = { kind: "link"; url: string } | { kind: "history"; key: string };

// Only active while this form contains writing or media. No draft is persisted,
// and no History methods or Next.js routing internals are replaced.
export function useUnsavedPostWarning(hasChanges: boolean) {
  const [pending, setPending] = useState<LeaveTarget | null>(null);
  const [leaveError, setLeaveError] = useState("");
  const guardActive = useRef(hasChanges);
  const allowedHistoryKey = useRef<string | null>(null);
  const skipNextUnload = useRef(false);
  const unloadResetTimer = useRef<number | null>(null);
  const mounted = useRef(false);
  const id = useId();
  const stay = useCallback(() => { setPending(null); setLeaveError(""); }, []);
  const dialogRef = useDialogFocus<HTMLDivElement>(Boolean(pending), stay);
  const markSaved = useCallback(() => {
    guardActive.current = false;
    skipNextUnload.current = false;
    allowedHistoryKey.current = null;
    setPending(null);
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (unloadResetTimer.current) window.clearTimeout(unloadResetTimer.current);
    };
  }, []);

  useEffect(() => {
    guardActive.current = hasChanges;
    if (!hasChanges) { setPending(null); return; }

    function isCurrentPage(url: URL) {
      return url.origin === window.location.origin && url.pathname === window.location.pathname && url.search === window.location.search;
    }
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      if (!guardActive.current) return;
      if (skipNextUnload.current) { skipNextUnload.current = false; return; }
      event.preventDefault();
      // Browsers choose their own warning text; this also supports older ones.
      event.returnValue = "You have an unfinished post.";
    }
    function warnBeforeLink(event: MouseEvent) {
      if (!guardActive.current || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.hasAttribute("download") || (link.target && link.target.toLowerCase() !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (!["http:", "https:"].includes(url.protocol) || isCurrentPage(url)) return;
      event.preventDefault();
      // Do not stop propagation: menus can still close their own panels, and
      // Next Link respects defaultPrevented before starting navigation.
      setLeaveError("");
      setPending({ kind: "link", url: url.href });
    }
    function warnBeforeHistory(event: NavigateEvent) {
      if (!guardActive.current || event.navigationType !== "traverse") return;
      if (allowedHistoryKey.current === event.destination.key) { allowedHistoryKey.current = null; return; }
      // Same-document Back/Forward protection is a progressive enhancement.
      // Older browsers still get link and full-page unload warnings; never
      // patch pushState/popstate or add synthetic history entries.
      if (!event.cancelable || !event.destination.sameDocument || !event.destination.key || isCurrentPage(new URL(event.destination.url))) return;
      event.preventDefault();
      setLeaveError("");
      setPending({ kind: "history", key: event.destination.key });
    }
    const navigation = "navigation" in window ? window.navigation : null;
    document.addEventListener("click", warnBeforeLink, true);
    window.addEventListener("beforeunload", warnBeforeUnload);
    navigation?.addEventListener("navigate", warnBeforeHistory);
    return () => {
      document.removeEventListener("click", warnBeforeLink, true);
      window.removeEventListener("beforeunload", warnBeforeUnload);
      navigation?.removeEventListener("navigate", warnBeforeHistory);
      allowedHistoryKey.current = null;
      skipNextUnload.current = false;
    };
  }, [hasChanges]);

  function leave() {
    if (!pending) return;
    const target = pending;
    const failed = () => {
      allowedHistoryKey.current = null;
      skipNextUnload.current = false;
      if (mounted.current) { setPending(target); setLeaveError("Could not leave this page. Your writing is still here; you can keep editing."); }
    };
    try {
      if (target.kind === "history") {
        const navigation = "navigation" in window ? window.navigation : null;
        if (!navigation) { failed(); return; }
        allowedHistoryKey.current = target.key;
        const result = navigation.traverseTo(target.key);
        void Promise.all([result.committed, result.finished]).catch(failed);
      } else {
        // After explicit confirmation, a normal document navigation also
        // handles plain links (including the separate Talent Rise preview).
        skipNextUnload.current = true;
        if (unloadResetTimer.current) window.clearTimeout(unloadResetTimer.current);
        unloadResetTimer.current = window.setTimeout(() => { skipNextUnload.current = false; }, 1000);
        window.location.assign(target.url);
      }
      setPending(null);
    } catch { failed(); }
  }

  const warning = pending ? createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div ref={dialogRef} tabIndex={-1} role="alertdialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} className="w-full max-w-md rounded-2xl border border-white/15 bg-[var(--bg-secondary)] p-6 shadow-2xl">
        <h2 id={`${id}-title`} className="text-xl font-bold">Leave your unfinished post?</h2>
        <p id={`${id}-description`} className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">Leaving may discard your writing and selected media. Stay here to finish your post, or wait for confirmation if you have already pressed Submit.</p>
        <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={stay} className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black">Keep editing</button><button type="button" onClick={leave} className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-white">Leave page</button></div>
        {leaveError && <p role="alert" className="mt-4 text-sm leading-6 text-red-300">{leaveError}</p>}
      </div>
    </div>, document.body,
  ) : null;

  return { warning, markSaved };
}
