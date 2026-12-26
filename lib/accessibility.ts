import type { GuideLanguage } from "@/lib/gospel/languages";

export type AccessibilityPreferences = {
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
};

export const accessibilityKey = "gospelarrow-accessibility-v1";
export const defaultAccessibility: AccessibilityPreferences = {
  largeText: false, highContrast: false, reduceMotion: false,
};

type BrowserStorage = { readonly localStorage: Pick<Storage, "getItem" | "setItem" | "removeItem"> };

function preferences(value: unknown): AccessibilityPreferences {
  if (!value || typeof value !== "object") return defaultAccessibility;
  const data = value as Partial<AccessibilityPreferences>;
  return {
    largeText: data.largeText === true,
    highContrast: data.highContrast === true,
    reduceMotion: data.reduceMotion === true,
  };
}

export function readAccessibility(browser: BrowserStorage) {
  let stored;
  try {
    stored = browser.localStorage.getItem(accessibilityKey);
  } catch {
    return { choices: defaultAccessibility, temporary: true };
  }
  try {
    return { choices: stored ? preferences(JSON.parse(stored)) : defaultAccessibility, temporary: false };
  } catch {
    return { choices: defaultAccessibility, temporary: false };
  }
}

// Keep only explicit browser choices. Device preferences are always applied
// separately so changing them or resetting the site never leaves a stale value.
export function saveAccessibility(browser: BrowserStorage, value: AccessibilityPreferences) {
  const choices = preferences(value);
  try {
    if (Object.values(choices).some(Boolean)) browser.localStorage.setItem(accessibilityKey, JSON.stringify(choices));
    else browser.localStorage.removeItem(accessibilityKey);
    return { choices, temporary: false };
  } catch {
    return { choices, temporary: true };
  }
}

export function effectiveAccessibility(choices: AccessibilityPreferences, device: AccessibilityPreferences) {
  return {
    largeText: choices.largeText,
    highContrast: choices.highContrast || device.highContrast,
    reduceMotion: choices.reduceMotion || device.reduceMotion,
  };
}

export function applyAccessibility(root: Pick<HTMLElement, "toggleAttribute">, settings: AccessibilityPreferences) {
  root.toggleAttribute("data-ga-large", settings.largeText);
  root.toggleAttribute("data-ga-contrast", settings.highContrast);
  root.toggleAttribute("data-ga-motion", settings.reduceMotion);
}

export const accessibilityLabels = {
  en: {
    title: "Accessibility settings", close: "Close accessibility settings",
    largeText: ["Larger text", "Increase text size across the site."],
    highContrast: ["Higher contrast", "Make text, borders and focus easier to see."],
    reduceMotion: ["Reduce animation", "Limit movement and page transitions."],
    on: "On", off: "Off", device: "Enabled by your device.",
    temporary: "Browser storage is unavailable. Changes last until you reload or leave the site.",
    applied: "Choices apply immediately and stay in this browser.",
    cleared: "Settings reset. Device preferences still apply.",
    reset: "Reset settings", done: "Done",
  },
  es: {
    title: "Ajustes de accesibilidad", close: "Cerrar los ajustes de accesibilidad",
    largeText: ["Texto más grande", "Aumenta el tamaño del texto en todo el sitio."],
    highContrast: ["Mayor contraste", "Distingue mejor el texto, los bordes y el foco del teclado."],
    reduceMotion: ["Reducir animaciones", "Limita el movimiento y las transiciones entre páginas."],
    on: "Sí", off: "No", device: "Activado por tu dispositivo.",
    temporary: "El navegador no puede guardar los cambios. Se perderán al recargar la página o salir del sitio.",
    applied: "Los cambios se aplican al instante y se guardan en este navegador.",
    cleared: "Se han restablecido los ajustes. Se mantienen las preferencias del dispositivo.",
    reset: "Restablecer ajustes", done: "Listo",
  },
  pt: {
    title: "Configurações de acessibilidade", close: "Fechar as configurações de acessibilidade",
    largeText: ["Texto maior", "Aumente o tamanho do texto em todo o site."],
    highContrast: ["Alto contraste", "Destaque o texto, as bordas e o foco do teclado."],
    reduceMotion: ["Reduzir animações", "Limite os movimentos e as transições entre páginas."],
    on: "Sim", off: "Não", device: "Ativado pelo dispositivo.",
    temporary: "O navegador não pode salvar as alterações. Elas serão perdidas se você recarregar a página ou sair do site.",
    applied: "As alterações entram em vigor imediatamente e ficam salvas neste navegador.",
    cleared: "Configurações restauradas. As preferências do dispositivo continuam valendo.",
    reset: "Restaurar padrões", done: "Concluído",
  },
  fr: {
    title: "Paramètres d’accessibilité", close: "Fermer les paramètres d’accessibilité",
    largeText: ["Texte agrandi", "Augmentez la taille du texte sur tout le site."],
    highContrast: ["Contraste élevé", "Distinguez mieux le texte, les bordures et la sélection au clavier."],
    reduceMotion: ["Réduire les animations", "Limitez les mouvements et les transitions entre les pages."],
    on: "Oui", off: "Non", device: "Activé par votre appareil.",
    temporary: "Le navigateur ne peut pas enregistrer vos choix. Ils seront perdus si vous rechargez la page ou quittez le site.",
    applied: "Vos choix prennent effet immédiatement et restent enregistrés dans ce navigateur.",
    cleared: "Paramètres réinitialisés. Les préférences de votre appareil restent actives.",
    reset: "Réinitialiser", done: "Terminé",
  },
  sw: {
    title: "Mipangilio ya ufikivu", close: "Funga mipangilio ya ufikivu",
    largeText: ["Maandishi makubwa", "Ongeza ukubwa wa maandishi kwenye tovuti nzima."],
    highContrast: ["Utofautishaji wa rangi", "Ona maandishi, mipaka na sehemu uliyochagua kwa uwazi zaidi."],
    reduceMotion: ["Punguza miondoko", "Punguza miondoko unapotumia tovuti na kubadili kurasa."],
    on: "Ndiyo", off: "Hapana", device: "Kifaa chako kimewasha chaguo hili.",
    temporary: "Kivinjari hakiwezi kuhifadhi mabadiliko. Ukipakia ukurasa upya au ukiondoka kwenye tovuti, yatapotea.",
    applied: "Mabadiliko yanaanza mara moja na yanahifadhiwa kwenye kivinjari hiki.",
    cleared: "Mipangilio imerejeshwa. Mapendeleo ya kifaa chako bado yanatumika.",
    reset: "Rejesha mipangilio", done: "Nimemaliza",
  },
  ar: {
    title: "إعدادات إمكانية الوصول", close: "إغلاق إعدادات إمكانية الوصول",
    largeText: ["تكبير النص", "زيادة حجم النص في الموقع بأكمله."],
    highContrast: ["تباين أعلى", "إبراز النص والحدود والعنصر المحدد بلوحة المفاتيح."],
    reduceMotion: ["تقليل الحركة", "الحد من الحركة وتأثيرات الانتقال بين الصفحات."],
    on: "مفعّل", off: "متوقف", device: "مفعّل من إعدادات جهازك.",
    temporary: "يتعذّر على المتصفح حفظ التغييرات. ستُفقد عند إعادة تحميل الصفحة أو مغادرة الموقع.",
    applied: "تسري اختياراتك فورًا وتُحفظ في هذا المتصفح.",
    cleared: "تمت إعادة ضبط الإعدادات. تظل تفضيلات جهازك سارية.",
    reset: "إعادة ضبط الإعدادات", done: "تم",
  },
} as const satisfies Record<GuideLanguage, Record<keyof AccessibilityPreferences, readonly [string, string]> & Record<string, unknown>>;
