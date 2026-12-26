"use client";

import { useEffect, useRef, useState } from "react";

type Destination =
  | { kind: "history"; key: string }
  | { kind: "control"; element: HTMLAnchorElement | HTMLButtonElement; href?: string };

type Warning = {
  title: string; help: string; stay: string; download: string; error: string; unavailable: string; leave: string;
};
const reviewWarning: Warning = {
  title: "Keep your notes?",
  help: "Leaving clears what you wrote. If you want a copy, download it and check the file before leaving.",
  stay: "Keep writing", download: "Download a copy (TXT)",
  error: "Couldn’t start a download. Choose Keep writing to copy your notes manually.",
  unavailable: "That destination is unavailable. Your notes are still here.",
  leave: "Leave and clear notes",
};

// One guard covers the surrounding page links, mobile bar and open drawer.
// No note text enters the navigation state.
export function DraftGuard({ download, error, clear, warning = reviewWarning }: {
  download: () => void; error: boolean; clear: () => void; warning?: Warning;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<Destination | null>(null);
  const leaving = useRef(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    function confirm(destination: Destination) {
      if (!dialog.current || dialog.current.open) return;
      pending.current = destination;
      setUnavailable(false);
      dialog.current.showModal();
    }

    function follow(event: MouseEvent) {
      if (leaving.current || event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
      // Intercept before React starts a sign-out or marks a notification read.
      // Modifier keys change link behaviour, but still activate a button.
      const element = event.target.closest("a[href],button[data-leaves-page]");
      if (element instanceof HTMLAnchorElement) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || element.hasAttribute("download") ||
            (element.target && element.target.toLowerCase() !== "_self")) return;
        const url = new URL(element.href);
        if (url.origin === location.origin && url.pathname === location.pathname &&
          url.search === location.search && url.hash) return;
      } else if (!(element instanceof HTMLButtonElement) || element.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      confirm({ kind: "control", element, href: element instanceof HTMLAnchorElement ? element.href : undefined });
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
      confirm({ kind: "history", key });
    }

    const capture = { capture: true };
    document.addEventListener("click", follow, capture);
    window.addEventListener("beforeunload", unload);
    window.navigation?.addEventListener("navigate", traverse);
    return () => {
      document.removeEventListener("click", follow, capture);
      window.removeEventListener("beforeunload", unload);
      window.navigation?.removeEventListener("navigate", traverse);
    };
  }, []);

  function stay() {
    if (leaving.current) return;
    const destination = pending.current;
    pending.current = null;
    dialog.current?.close();
    if (destination?.kind === "control" && destination.element.isConnected) {
      destination.element.focus({ preventScroll: true });
    }
  }

  async function leave() {
    const destination = pending.current;
    if (!destination || leaving.current) return;
    leaving.current = true;
    try {
      if (destination.kind === "history") {
        // A history entry may disappear while a reader checks their download.
        const result = window.navigation.traverseTo(destination.key);
        await Promise.all([result.committed, result.finished]);
        if (pending.current !== destination) return;
        dialog.current?.close();
      } else {
        const { element, href } = destination;
        if (!element.isConnected || (element instanceof HTMLButtonElement ? element.disabled : element.href !== href)) {
          setUnavailable(true);
          return;
        }
        dialog.current?.close();
        element.click();
      }
      pending.current = null;
      clear();
    } catch {
      setUnavailable(true);
      if (dialog.current && !dialog.current.open) dialog.current.showModal();
    } finally {
      // On success clear() unmounts the guard. Do not trigger a second
      // beforeunload prompt while the browser starts a document navigation.
      if (pending.current) leaving.current = false;
    }
  }

  const button = "min-h-11 rounded-xl border border-white/25 px-4 py-2 text-sm font-bold hover:bg-white/10";
  return <dialog ref={dialog} data-draft-guard aria-labelledby="leave-title" aria-describedby="leave-help"
    onCancel={event => { event.preventDefault(); stay(); }}
    className="fixed inset-0 z-50 m-auto max-h-[90dvh] w-[min(28rem,90vw)] overflow-auto rounded-3xl border border-white/20 bg-[#18251f] p-6 text-[var(--cream)] shadow-2xl backdrop:bg-black/70">
    <h2 className="ga-display text-3xl" id="leave-title">{warning.title}</h2>
    <p className="mt-3 leading-7" id="leave-help">{warning.help}</p>
    <div className="mt-5 grid gap-3">
      <button type="button" className="min-h-11 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#201e0e]"
        onClick={stay}>{warning.stay}</button>
      <button type="button" className={button} onClick={download}>{warning.download}</button>
      {error && <p role="alert">{warning.error}</p>}
      {unavailable && <p role="alert">{warning.unavailable}</p>}
      <button type="button" className={button} disabled={unavailable} onClick={leave}>{warning.leave}</button>
    </div>
  </dialog>;
}
