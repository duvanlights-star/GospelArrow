"use client";

import { useEffect, useRef } from "react";

// One guard covers the surrounding page links, mobile bar and open drawer.
// No note text enters the navigation state.
export function DraftGuard({ download, error, clear }: { download: () => void; error: boolean; clear: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const resume = useRef<(() => void) | null>(null);
  const leaving = useRef(false);

  useEffect(() => {
    function confirm(action: () => void) {
      if (!dialog.current || dialog.current.open) return;
      resume.current = action;
      dialog.current.showModal();
    }

    function follow(event: MouseEvent) {
      if (leaving.current || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") ||
          (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      if (url.origin === location.origin && url.pathname === location.pathname &&
        url.search === location.search && url.hash) return;
      event.preventDefault();
      event.stopPropagation();
      confirm(() => link.click());
    }

    function unload(event: BeforeUnloadEvent) {
      if (leaving.current) return;
      event.preventDefault();
      event.returnValue = true;
    }

    function traverse(event: NavigateEvent) {
      if (leaving.current || !event.cancelable || event.hashChange || event.navigationType !== "traverse") return;
      const key = event.destination.key;
      if (!key || !event.destination.sameDocument) return;
      event.preventDefault();
      confirm(() => { window.navigation.traverseTo(key); });
    }

    document.addEventListener("click", follow, true);
    window.addEventListener("beforeunload", unload);
    window.navigation?.addEventListener("navigate", traverse);
    return () => {
      document.removeEventListener("click", follow, true);
      window.removeEventListener("beforeunload", unload);
      window.navigation?.removeEventListener("navigate", traverse);
    };
  }, []);

  const button = "min-h-11 rounded-xl border border-white/25 px-4 py-2 text-sm font-bold hover:bg-white/10";
  return <dialog ref={dialog} aria-labelledby="leave-title" aria-describedby="leave-help"
    className="fixed inset-0 z-50 m-auto max-h-[90dvh] w-[min(28rem,90vw)] overflow-auto rounded-3xl border border-white/20 bg-[#18251f] p-6 text-[var(--cream)] shadow-2xl backdrop:bg-black/70">
    <h2 className="ga-display text-3xl" id="leave-title">Keep your notes?</h2>
    <p className="mt-3 leading-7" id="leave-help">Leaving clears what you wrote. If you want a copy, download it and check the file before leaving.</p>
    <div className="mt-5 grid gap-3">
      <button type="button" className="min-h-11 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e]"
        onClick={() => dialog.current?.close()}>Keep writing</button>
      <button type="button" className={button} onClick={download}>Download a copy (TXT)</button>
      {error && <p role="alert">Couldn’t start a download. Choose Keep writing to copy your notes manually.</p>}
      <button type="button" className={button} onClick={() => {
        dialog.current?.close();
        leaving.current = true;
        try { resume.current?.(); clear(); } finally { window.setTimeout(() => { leaving.current = false; }, 0); }
      }}>Leave and clear notes</button>
    </div>
  </dialog>;
}
