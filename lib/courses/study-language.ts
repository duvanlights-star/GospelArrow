import { isLanguage, type GuideLanguage } from "@/lib/gospel/languages";

const key = "gospelarrow-study-language-v1";
type Host = Pick<Window, "sessionStorage" | "localStorage" | "addEventListener" | "removeEventListener">;

// Only an explicit "Remember" choice outlives the tab. A link from a course
// or a downloaded guide can override the language without changing this choice.
export function createStudyLanguage(browser: () => Host) {
  const listeners = new Set<() => void>();
  let temporary: GuideLanguage | undefined;
  const notify = () => listeners.forEach(fn => fn());
  function read(storage: "localStorage" | "sessionStorage") {
    try {
      const code = browser()[storage].getItem(key);
      if (code && isLanguage(code)) return code;
    } catch { /* The in-memory choice is still available. */ }
    return null;
  }
  function select(code: GuideLanguage) {
    if (!isLanguage(code)) return;
    temporary = code;
    try { browser().sessionStorage.setItem(key, code); } catch { /* Current visit only. */ }
    notify();
  }
  function remember(code: GuideLanguage, enabled: boolean) {
    if (!isLanguage(code)) return false;
    try {
      const storage = browser().localStorage;
      if (enabled) storage.setItem(key, code);
      else storage.removeItem(key);
    } catch { return false; }
    select(code);
    return true;
  }
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) notify();
  }
  return {
    select, remember,
    saved: () => read("localStorage"),
    active: () => temporary ?? read("sessionStorage") ?? read("localStorage") ?? "en",
    subscribe(fn: () => void) {
      listeners.add(fn);
      if (listeners.size === 1) browser().addEventListener("storage", onStorage);
      return () => {
        listeners.delete(fn);
        if (!listeners.size) browser().removeEventListener("storage", onStorage);
      };
    },
  };
}

export const studyLanguage = createStudyLanguage(() => window);
