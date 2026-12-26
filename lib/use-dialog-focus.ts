"use client";

import { useEffect, useRef, type RefObject } from "react";

const focusableSelector = "a[href],summary,button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),iframe,[tabindex]:not([tabindex='-1'])";

// A modal above a drawer or popover owns focus and Escape. Leave the opener
// mounted so the browser can restore focus and a confirmed action can run.
export function draftDialogOpen() {
  return document.querySelector("dialog[data-draft-guard][open]") !== null;
}

// Callers pass a stable onClose callback. Keep focus inside the open reader or
// drawer, then return it to the control that opened it when that still exists.
export function useDialogFocus<T extends HTMLElement>(open: boolean, onClose: () => void, returnFocusRef?: RefObject<HTMLElement | null>) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previouslyFocused = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const controls = () => Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector))
      .filter((element) => element.getClientRects().length > 0 && !element.closest("[inert]") && element.tabIndex >= 0);
    const focusFirst = () => (controls()[0] ?? dialog).focus({ preventScroll: true });
    function handleKey(event: KeyboardEvent) {
      if (draftDialogOpen()) return;
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); return; }
      if (event.key !== "Tab") return;
      const elements = controls();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first || !last) { event.preventDefault(); dialog!.focus(); return; }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
    function keepFocusInside(event: FocusEvent) {
      if (draftDialogOpen()) return;
      if (event.target instanceof Node && !dialog!.contains(event.target)) focusFirst();
    }
    document.addEventListener("keydown", handleKey, true);
    document.addEventListener("focusin", keepFocusInside);
    focusFirst();
    return () => {
      document.removeEventListener("keydown", handleKey, true);
      document.removeEventListener("focusin", keepFocusInside);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected && !previouslyFocused.closest("[inert]")) previouslyFocused.focus({ preventScroll: true });
    };
  }, [open, onClose, returnFocusRef]);
  return ref;
}
