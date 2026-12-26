import type { GuideLanguage as ListenLocale } from "./languages";

export type { ListenLocale };
export type ListenState = "checking" | "unsupported" | "missing" | "ready" | "playing" | "paused" | "stopped" | "finished" | "failed";
export type Player = { toggle: () => void; stop: () => void; dispose: () => void };

export const listenLabels = {
  en: {
    listen: "Listen", pause: "Pause", resume: "Resume", stop: "Stop",
    checking: "Checking for a voice on this device…",
    unsupported: "This browser can’t read aloud.",
    missing: "No English voice found. Check your device’s speech settings.",
    ready: "Uses an English voice on this device.",
    playing: "Reading aloud.", paused: "Paused. Resume repeats the current phrase.",
    stopped: "Reading stopped.", finished: "Reading complete.", failed: "Playback failed. Please try again.",
  },
  es: {
    listen: "Escuchar", pause: "Pausar", resume: "Reanudar", stop: "Detener",
    checking: "Buscando una voz en este dispositivo…",
    unsupported: "Este navegador no permite la lectura en voz alta.",
    missing: "No se encontró una voz en español. Revisa los ajustes de voz de tu dispositivo.",
    ready: "Se usará una voz en español de este dispositivo.",
    playing: "Lectura en voz alta.", paused: "En pausa. Al reanudar, se repetirá la frase actual.",
    stopped: "Lectura detenida.", finished: "Lectura terminada.", failed: "No se pudo reproducir el audio. Inténtalo de nuevo.",
  },
  pt: {
    listen: "Ouvir", pause: "Pausar", resume: "Retomar", stop: "Parar",
    checking: "Procurando uma voz neste dispositivo…",
    unsupported: "Este navegador não permite a leitura em voz alta.",
    missing: "Nenhuma voz em português foi encontrada. Verifique as configurações de voz do dispositivo.",
    ready: "A leitura usa uma voz em português deste dispositivo.",
    playing: "Leitura em voz alta.", paused: "Em pausa. Ao retomar, a frase atual será repetida.",
    stopped: "Leitura interrompida.", finished: "Leitura concluída.", failed: "Não foi possível reproduzir o áudio. Tente novamente.",
  },
  fr: {
    listen: "Écouter", pause: "Pause", resume: "Reprendre", stop: "Arrêter",
    checking: "Recherche d’une voix sur cet appareil…",
    unsupported: "Ce navigateur ne permet pas la lecture à voix haute.",
    missing: "Aucune voix en français trouvée. Vérifiez les réglages de synthèse vocale de votre appareil.",
    ready: "La lecture utilise une voix française de cet appareil.",
    playing: "Lecture en cours.", paused: "En pause. La phrase en cours sera répétée à la reprise.",
    stopped: "Lecture arrêtée.", finished: "Lecture terminée.", failed: "La lecture a échoué. Veuillez réessayer.",
  },
  sw: {
    listen: "Sikiliza", pause: "Sitisha kwa muda", resume: "Endelea", stop: "Simamisha",
    checking: "Inatafuta sauti kwenye kifaa hiki…",
    unsupported: "Kivinjari hiki hakiwezi kusoma kwa sauti.",
    missing: "Hakuna sauti ya Kiswahili iliyopatikana. Angalia mipangilio ya sauti ya kifaa chako.",
    ready: "Usomaji utatumia sauti ya Kiswahili kwenye kifaa hiki.",
    playing: "Inasoma kwa sauti.", paused: "Usomaji umesitishwa. Ukiendelea, sehemu hii itarudiwa.",
    stopped: "Usomaji umesimamishwa.", finished: "Usomaji umekamilika.", failed: "Imeshindwa kusoma kwa sauti. Tafadhali jaribu tena.",
  },
  ar: {
    listen: "استمع", pause: "إيقاف مؤقت", resume: "استئناف", stop: "إيقاف",
    checking: "جارٍ البحث عن صوت على هذا الجهاز…",
    unsupported: "هذا المتصفح لا يدعم القراءة بصوت عالٍ.",
    missing: "لم يُعثر على صوت عربي. تحقّق من إعدادات النطق على جهازك.",
    ready: "تستخدم القراءة صوتًا عربيًا على هذا الجهاز.",
    playing: "القراءة جارية.", paused: "توقفت القراءة مؤقتًا. ستُعاد العبارة الحالية عند الاستئناف.",
    stopped: "توقفت القراءة.", finished: "اكتملت القراءة.", failed: "تعذّر تشغيل الصوت. يُرجى المحاولة مرة أخرى.",
  },
} satisfies Record<ListenLocale, Record<ListenState | "listen" | "pause" | "resume" | "stop", string>>;

// Keep each utterance short and preserve sentence and paragraph breaks.
// Split unusually long words by code point so a surrogate pair stays intact.
export function speechChunks(text: string) {
  const chunks: string[] = [];
  const limit = 120;
  for (const paragraph of text.split(/[\r\n]+/)) {
    let phrase = "";
    for (const word of paragraph.match(/\S+/g) ?? []) {
      if (phrase && phrase.length + word.length + 1 > limit) {
        chunks.push(phrase);
        phrase = "";
      }
      if (phrase) phrase += " ";
      for (const character of word) {
        if (phrase.length + character.length > limit) {
          chunks.push(phrase);
          phrase = "";
        }
        phrase += character;
      }
      if (/[.!?؟…]["'»”’)]*$/u.test(word)) {
        chunks.push(phrase);
        phrase = "";
      }
    }
    if (phrase) chunks.push(phrase);
  }
  return chunks;
}

export function installedVoice(locale: ListenLocale, voices: SpeechSynthesisVoice[]) {
  const local = voices.filter(voice => voice.localService === true &&
    voice.lang.toLowerCase().split(/[-_]/)[0] === locale);
  return local.find(voice => voice.default) ?? local[0];
}

export function connectSpeech(locale: ListenLocale, text: string, notify: (state: ListenState) => void,
  host: typeof window = window): Player | null {
  let synth: SpeechSynthesis;
  let Utterance: typeof SpeechSynthesisUtterance;
  try {
    synth = host.speechSynthesis;
    Utterance = host.SpeechSynthesisUtterance;
    if (!synth || typeof Utterance !== "function" || typeof synth.getVoices !== "function" ||
      typeof synth.speak !== "function" || typeof synth.cancel !== "function") {
      notify("unsupported");
      return null;
    }
  } catch {
    notify("unsupported");
    return null;
  }

  const chunks = speechChunks(text);
  let state: ListenState = "checking";
  let disposed = false;
  let index = 0;
  let current: SpeechSynthesisUtterance | null = null;
  let timeout: number | undefined;

  function update(next: ListenState) {
    if (disposed || next === state) return;
    state = next;
    notify(next);
  }

  function voice() {
    try {
      return installedVoice(locale, synth.getVoices());
    } catch {
      return undefined;
    }
  }

  function release(cancel: boolean) {
    const active = current;
    if (!active) return;
    // Some engines deliver end or error even after cancellation. Invalidate
    // the utterance before touching the browser's shared speech queue.
    current = null;
    host.clearTimeout(timeout);
    active.onend = active.onerror = null;
    if (cancel) {
      try { synth.cancel(); } catch { return false; }
    }
    return true;
  }

  function checkVoices() {
    if (disposed) return;
    if (!voice()) {
      release(true);
      update("missing");
    } else if (state === "checking" || state === "missing") {
      update("ready");
    }
  }

  function speak() {
    if (disposed || current) return;
    const selected = voice();
    if (!selected) return update("missing");
    try {
      const utterance = new Utterance(chunks[index]);
      utterance.voice = selected;
      utterance.lang = selected.lang.replace(/_/g, "-");
      // Do not fall back to the browser's default if it rejected the voice.
      if (!utterance.voice || !installedVoice(locale, [utterance.voice])) return update("failed");
      current = utterance;
      utterance.onend = () => {
        if (current !== utterance) return;
        release(false);
        if (++index < chunks.length) speak();
        else update("finished");
      };
      utterance.onerror = () => {
        if (current !== utterance) return;
        release(false);
        update("failed");
      };
      // Avoid leaving a silent or disconnected engine stuck in playback.
      timeout = host.setTimeout(() => {
        if (current !== utterance) return;
        release(true);
        update("failed");
      }, 45_000);
      update("playing");
      synth.speak(utterance);
    } catch {
      release(true);
      update("failed");
    }
  }

  function toggle() {
    if (disposed || !chunks.length || state === "checking" || state === "missing") return;
    if (state === "playing") {
      // Cancelling and replaying just this phrase also works on devices that
      // implement pause as stop, without leaving the shared queue paused.
      update(release(true) ? "paused" : "failed");
    } else {
      if (state !== "paused") index = 0;
      speak();
    }
  }

  function stop() {
    if (disposed || (state !== "playing" && state !== "paused")) return;
    update(release(true) === false ? "failed" : "stopped");
  }

  synth.addEventListener?.("voiceschanged", checkVoices);
  host.addEventListener("focus", checkVoices);
  host.addEventListener("pagehide", stop);
  // The initial list can be empty, and some browsers omit voiceschanged.
  if (voice()) update("ready");
  else notify("checking");
  const retry = host.setTimeout(checkVoices, 1200);
  return {
    toggle, stop,
    dispose() {
      disposed = true;
      host.clearTimeout(retry);
      synth.removeEventListener?.("voiceschanged", checkVoices);
      host.removeEventListener("focus", checkVoices);
      host.removeEventListener("pagehide", stop);
      release(true);
    },
  };
}
