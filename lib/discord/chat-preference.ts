const STORAGE_KEY = "gospelarrow-chat-auto-load";
const CHANGE_EVENT = "gospelarrow:chat-auto-load";
let sessionPreference: boolean | undefined;

export function getChatAutoLoad(): boolean {
  if (typeof window === "undefined") return false;
  if (sessionPreference !== undefined) return sessionPreference;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    // Chat still works for this session when browser storage is unavailable.
    return false;
  }
}

export function getServerChatAutoLoad(): boolean {
  return false;
}

export function setChatAutoLoad(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (enabled) window.localStorage.setItem(STORAGE_KEY, "true");
    else window.localStorage.removeItem(STORAGE_KEY);
    sessionPreference = undefined;
  } catch {
    // Keep only the in-memory preference; never store authentication data.
    sessionPreference = enabled;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeChatAutoLoad(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      sessionPreference = undefined;
      onChange();
    }
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
