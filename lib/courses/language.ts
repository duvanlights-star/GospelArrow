import type { CourseId } from "./curriculum";
import type { GuideLanguage } from "@/lib/gospel/languages";

export type CourseLanguage = Exclude<GuideLanguage, "en">;
export function cataloguePath(locale: GuideLanguage) {
  return locale === "en" ? "/courses" : `/courses/language/${locale}` as const;
}

export function translatedPath(locale: GuideLanguage, course: CourseId, lesson: number) {
  return `${cataloguePath(locale)}/${course}/${lesson}` as const;
}

// A fragment is public and travels between the six editions. Only carry an
// actual verse of this lesson. Never copy a query or an arbitrary fragment.
export function selectedNumber(hash: string, numbers: readonly string[]) {
  return numbers.find(number => hash === "#verse-" + number) ?? "";
}

export const courseWords = {
  es: {
    title: "Cursos para profundizar en la Biblia", lesson: "Lección", observe: "¿Qué notas en el texto?",
    intro: "Elige un curso de cuatro lecciones. Lee el pasaje en tu Biblia o en Bible.com. El texto bíblico incluido está en inglés.",
    progress: "Lecciones completadas", mark: "Marcar como completada", undo: "Desmarcar lección", next: "Continuar",
    review: "Repasar", reviewed: "Marcar como repasada", date: "Próximo repaso sugerido",
    local: "Las marcas se comparten entre idiomas y solo se guardan en este navegador. Cualquiera que lo use puede verlas.",
    temporary: "No se pudo guardar el progreso. Los cambios son temporales.", changed: "El progreso ha cambiado. Compruébalo e inténtalo de nuevo.",
    tools: "Comparar pasajes (en inglés)",
  },
  pt: {
    title: "Cursos para aprofundar o estudo da Bíblia", lesson: "Lição", observe: "O que você percebe no texto?",
    intro: "Escolha um curso de quatro lições. Leia a passagem na sua Bíblia ou em Bible.com. O texto bíblico incluído está em inglês.",
    progress: "Lições concluídas", mark: "Marcar como concluída", undo: "Desmarcar lição", next: "Continuar",
    review: "Revisar", reviewed: "Marcar como revisada", date: "Próxima revisão sugerida",
    local: "As marcações valem para todos os idiomas e ficam apenas neste navegador. Quem usar o navegador poderá vê-las.",
    temporary: "Não foi possível salvar o progresso. As alterações são temporárias.", changed: "O progresso mudou. Confira e tente novamente.",
    tools: "Comparar passagens (em inglês)",
  },
  fr: {
    title: "Approfondir la Bible", lesson: "Leçon", observe: "Que remarquez-vous dans ce texte ?",
    intro: "Choisissez un parcours de quatre leçons. Lisez le passage dans votre Bible ou sur Bible.com. Le texte biblique inclus est en anglais.",
    progress: "Leçons terminées", mark: "Marquer la leçon comme terminée", undo: "Décocher la leçon", next: "Continuer",
    review: "Relire", reviewed: "Marquer comme relue", date: "Prochaine relecture suggérée",
    local: "Le suivi est commun à toutes les langues et reste dans ce navigateur. Toute personne qui utilise ce navigateur peut le voir.",
    temporary: "Impossible de sauvegarder votre progression. Les modifications sont temporaires.", changed: "Votre progression a changé. Vérifiez-la et réessayez.",
    tools: "Comparer les passages (en anglais)",
  },
  sw: {
    title: "Kozi za kujifunza Biblia kwa kina", lesson: "Somo", observe: "Unaona nini katika kifungu hiki?",
    intro: "Chagua kozi yenye masomo manne. Soma kifungu katika Biblia yako au kwenye Bible.com. Maandiko yaliyo hapa ni ya Kiingereza.",
    progress: "Masomo yaliyokamilika", mark: "Weka alama ya kukamilisha somo", undo: "Ondoa alama ya kukamilisha", next: "Endelea",
    review: "Rudia", reviewed: "Weka alama ya kurudia somo", date: "Tarehe iliyopendekezwa ya kurudia",
    local: "Alama zako ni zilezile katika lugha zote na huhifadhiwa katika kivinjari hiki pekee. Mtu yeyote anayetumia kivinjari hiki anaweza kuziona.",
    temporary: "Alama hazikuweza kuhifadhiwa. Mabadiliko ni ya muda tu.", changed: "Alama zimebadilika. Zikague na ujaribu tena.",
    tools: "Linganisha vifungu (kwa Kiingereza)",
  },
  ar: {
    title: "دورات للتعمّق في الكتاب المقدّس", lesson: "الدرس", observe: "ماذا تلاحظ في النص؟",
    intro: "اختر دورة من أربعة دروس. اقرأ المقطع في كتابك المقدّس أو على موقع Bible.com. النصّ الكتابي المرفق باللغة الإنجليزية.",
    progress: "الدروس المكتملة", mark: "تسجيل الدرس كمكتمل", undo: "إلغاء علامة الإكمال", next: "متابعة",
    review: "مراجعة", reviewed: "تسجيل المراجعة", date: "الموعد المقترح للمراجعة التالية",
    local: "علامات التقدّم مشتركة بين اللغات وتُحفظ في هذا المتصفّح فقط. كل من يستخدمه يستطيع رؤيتها.",
    temporary: "تعذّر حفظ التقدّم. التغييرات مؤقتة.", changed: "تغيّرت علامات التقدّم. تحقّق منها ثم حاول مرة أخرى.",
    tools: "مقارنة المقاطع (بالإنجليزية)",
  },
} as const;
