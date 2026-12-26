import type { studyPath } from "@/lib/discipleship/paths";

export const localeIds = ["en", "es", "pt", "fr", "sw", "ar"] as const;
export type GuideLanguage = (typeof localeIds)[number];

export function isLanguage(value: string): value is GuideLanguage {
  return localeIds.some(locale => locale === value);
}

export function guidePath(locale: GuideLanguage) {
  return `/gospel/${locale}` as const;
}

// Only share this public path. A browser address can contain private query or fragment data.
export async function copyGuide(locale: GuideLanguage, publicUrl: string, browser: Pick<Navigator, "clipboard">, sessionPath?: ReturnType<typeof studyPath>) {
  try {
    const link = new URL(publicUrl);
    link.pathname = sessionPath ?? guidePath(locale);
    link.search = link.hash = "";
    await browser.clipboard.writeText(link.href);
    return "copied" as const;
  } catch {
    return "manual" as const;
  }
}

export const languages = {
  en: {
    name: "English", dir: "ltr", region: "en_GB",
    skip: "Skip to the guide", home: "Home", choose: "Choose a language", contents: "In this guide",
    about: "A short introduction to Jesus. The Bible passages are from the World English Bible.",
    bible: "Read in English", plan: "Meet Jesus · 7-day reading plan", community: "Visit the community",
    share: "Read with a friend", invite: "Would someone you know like to read this together? Ask first and give them room to say no.",
    copy: "Copy link", copied: "Guide link copied.", manual: "Select and copy the link below.",
    download: "Save as text", print: "Print", top: "Back to top",
  },
  es: {
    name: "Español", dir: "ltr", region: "es_ES",
    skip: "Ir a la guía", home: "Inicio (en inglés)", choose: "Elige un idioma", contents: "En esta guía",
    about: "Una breve introducción a Jesús. Los pasajes bíblicos están en inglés (World English Bible).",
    bible: "Leer en inglés", plan: "Conoce a Jesús · Plan de lectura de 7 días (en inglés)", community: "Visita la comunidad (en inglés)",
    share: "Lee con alguien más", invite: "¿Conoces a alguien que quiera leer esta guía contigo? Pregúntale primero y respeta su decisión.",
    copy: "Copiar enlace", copied: "Se ha copiado el enlace a la guía.", manual: "Selecciona y copia el enlace de abajo.",
    download: "Guardar como texto", print: "Imprimir", top: "Volver arriba",
  },
  pt: {
    name: "Português", dir: "ltr", region: "pt_BR",
    skip: "Ir para o guia", home: "Início (em inglês)", choose: "Escolha um idioma", contents: "Neste guia",
    about: "Uma breve apresentação de Jesus. As passagens bíblicas estão em inglês (World English Bible).",
    bible: "Ler em inglês", plan: "Conheça Jesus · Plano de leitura de 7 dias (em inglês)", community: "Visite a comunidade (em inglês)",
    share: "Leia com alguém", invite: "Conhece alguém que gostaria de ler este guia com você? Pergunte primeiro e respeite a decisão da pessoa.",
    copy: "Copiar link", copied: "Link do guia copiado.", manual: "Selecione e copie o link abaixo.",
    download: "Salvar como texto", print: "Imprimir", top: "Voltar ao topo",
  },
  fr: {
    name: "Français", dir: "ltr", region: "fr_FR",
    skip: "Aller au guide", home: "Accueil (en anglais)", choose: "Choisir une langue", contents: "Dans ce guide",
    about: "Une brève présentation de Jésus. Les passages bibliques sont en anglais (World English Bible).",
    bible: "Lire en anglais", plan: "Découvrir Jésus · 7 jours de lecture (en anglais)", community: "Visiter la communauté (en anglais)",
    share: "Lire à deux", invite: "Connaissez-vous quelqu’un qui aimerait lire ce guide avec vous ? Demandez-lui d’abord et respectez sa réponse.",
    copy: "Copier le lien", copied: "Lien du guide copié.", manual: "Sélectionnez et copiez le lien ci-dessous.",
    download: "Enregistrer au format texte", print: "Imprimer", top: "Haut de page",
  },
  sw: {
    name: "Kiswahili", dir: "ltr", region: "sw_KE",
    skip: "Nenda kwenye mwongozo", home: "Ukurasa wa mwanzo (kwa Kiingereza)", choose: "Chagua lugha", contents: "Katika mwongozo huu",
    about: "Utangulizi mfupi kuhusu Yesu. Vifungu vya Biblia viko kwa Kiingereza (World English Bible).",
    bible: "Soma kwa Kiingereza", plan: "Mfahamu Yesu · Mpango wa kusoma wa siku 7 (kwa Kiingereza)", community: "Tembelea jumuiya (kwa Kiingereza)",
    share: "Soma na rafiki", invite: "Je, unamjua mtu ambaye angependa kusoma mwongozo huu pamoja nawe? Muulize kwanza na uheshimu uamuzi wake.",
    copy: "Nakili kiungo", copied: "Kiungo cha mwongozo kimenakiliwa.", manual: "Chagua kiungo kilicho hapa chini na ukinakili.",
    download: "Hifadhi kama faili la maandishi", print: "Chapisha", top: "Rudi juu",
  },
  ar: {
    name: "العربية", dir: "rtl", region: "ar_EG",
    skip: "انتقل إلى الدليل", home: "الصفحة الرئيسية (بالإنجليزية)", choose: "اختر اللغة", contents: "في هذا الدليل",
    about: "تعرّف على يسوع بإيجاز. المقاطع من الكتاب المقدس متاحة باللغة الإنجليزية (World English Bible).",
    bible: "اقرأ بالإنجليزية", plan: "تعرّف على يسوع · خطة قراءة لسبعة أيام (بالإنجليزية)", community: "زر مجتمعنا (بالإنجليزية)",
    share: "اقرأ مع صديق", invite: "هل تعرف شخصًا قد يرغب في قراءة هذا الدليل معك؟ اسأله أولًا واحترم قراره.",
    copy: "نسخ الرابط", copied: "تم نسخ رابط الدليل.", manual: "حدّد الرابط أدناه وانسخه.",
    download: "حفظ كملف نصي", print: "طباعة", top: "العودة إلى الأعلى",
  },
} as const;
