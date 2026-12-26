"use client";

import { createContext, useCallback, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  accessibilityKey, accessibilityLabels, applyAccessibility, defaultAccessibility, effectiveAccessibility, readAccessibility,
  saveAccessibility, type AccessibilityPreferences,
} from "@/lib/accessibility";
import { useDialogFocus } from "@/lib/use-dialog-focus";

type Settings = {
  device: AccessibilityPreferences;
  active: AccessibilityPreferences;
  temporary: boolean;
  save: (choices: AccessibilityPreferences) => void;
  choices: AccessibilityPreferences;
};

const SettingsContext = createContext<Settings | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState({ choices: defaultAccessibility, temporary: false });
  const [device, setDevice] = useState(defaultAccessibility);

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const contrast = window.matchMedia("(prefers-contrast: more)");
    const forced = window.matchMedia("(forced-colors: active)");
    function updateDevice() {
      setDevice({ ...defaultAccessibility, highContrast: contrast.matches || forced.matches, reduceMotion: motion.matches });
    }
    function sync(event: StorageEvent) {
      if (event.key !== accessibilityKey && event.key !== null) return;
      const current = readAccessibility(window);
      setStored(previous => previous.temporary ? previous : current);
    }
    updateDevice();
    setStored(readAccessibility(window));
    window.addEventListener("storage", sync);
    const queries = [motion, contrast, forced];
    for (const query of queries) query.addEventListener("change", updateDevice);
    return () => {
      window.removeEventListener("storage", sync);
      for (const query of queries) query.removeEventListener("change", updateDevice);
    };
  }, []);

  const { largeText, highContrast, reduceMotion } = effectiveAccessibility(stored.choices, device);
  useLayoutEffect(() => {
    applyAccessibility(document.documentElement, { largeText, highContrast, reduceMotion });
  }, [largeText, highContrast, reduceMotion]);

  const save = (choices: AccessibilityPreferences) => setStored(saveAccessibility(window, choices));
  return (
    <SettingsContext.Provider value={{ ...stored, device, save, active: { largeText, highContrast, reduceMotion } }}>
      {children}
    </SettingsContext.Provider>
  );
}

const options = ["largeText", "highContrast", "reduceMotion"] as const;

export function AccessibilityButton({ locale = "en" }: { locale?: keyof typeof accessibilityLabels }) {
  const settings = useContext(SettingsContext);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [reset, setReset] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const panel = useDialogFocus<HTMLDialogElement>(open, close, trigger);
  const id = useId();

  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open, panel]);

  if (!settings) return null;
  const { device, active, save, choices, temporary } = settings;
  const labels = accessibilityLabels[locale];
  const direction = locale === "ar" ? "rtl" : "ltr";
  return (
    <>
      <button ref={trigger} type="button" lang={locale} dir={direction} aria-label={labels.title} title={labels.title}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => { setReset(false); setOpen(true); }}
        className="inline-flex size-[44px] shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--cream)]">
        <span aria-hidden="true" className="font-serif text-[21px] font-semibold tracking-tight">{locale === "ar" ? "أب" : "Aa"}</span>
      </button>
      {open && (
        <dialog ref={panel} id={id} lang={locale} dir={direction} aria-labelledby={id + "-title"}
          onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}
          className="m-auto max-h-[calc(100dvh-24px)] w-[min(26rem,calc(100vw-24px))] max-w-none overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-[var(--bg-secondary)] p-0 text-start text-[var(--text-primary)] shadow-2xl backdrop:bg-black/70">
          <div className="p-4 [overflow-wrap:anywhere] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id={id + "-title"} className="ga-display text-2xl leading-tight text-[var(--cream)]">{labels.title}</h2>
              <button type="button" aria-label={labels.close} onClick={close}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/20 text-[var(--text-secondary)] hover:bg-white/10">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
                  <path d="M5 5l14 14m0-14L5 19" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="mt-4 divide-y divide-white/15 border-y border-white/15">
              {options.map(key => (
                <button key={key} type="button" aria-pressed={active[key]} aria-disabled={device[key]}
                  aria-labelledby={id + key} aria-describedby={id + key + "-hint"}
                  onClick={() => {
                    if (device[key]) return;
                    setReset(false);
                    save({ ...choices, [key]: !choices[key] });
                  }}
                  className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-start hover:text-[var(--accent-hover)] aria-disabled:cursor-default">
                  <span>
                    <span id={id + key} className="block font-semibold">{labels[key][0]}</span>
                    <span id={id + key + "-hint"} className="mt-1 block text-sm leading-5 text-[var(--text-secondary)]">
                      {device[key] ? labels.device : labels[key][1]}
                    </span>
                  </span>
                  <span aria-hidden="true" className={"inline-flex min-w-14 shrink-0 items-center justify-center rounded-full border px-2 py-1 text-sm font-bold " +
                    (active[key] ? "border-[var(--teal)] bg-[var(--teal-glow)] text-[var(--teal)]" : "border-white/30 text-[var(--text-secondary)]")}>
                    {active[key] ? labels.on : labels.off}
                  </span>
                </button>
              ))}
            </div>
            <p role="status" className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
              {temporary ? labels.temporary : reset ? labels.cleared : labels.applied}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <button type="button" onClick={() => { save(defaultAccessibility); setReset(true); }}
                className="min-h-11 text-[var(--text-secondary)] underline underline-offset-4 hover:text-white">{labels.reset}</button>
              <button type="button" onClick={close}
                className="min-h-11 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-[#251d05] hover:bg-[var(--cream)]">{labels.done}</button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
