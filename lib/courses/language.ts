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
    reset: "Restablecer el progreso de los cursos", cancel: "Cancelar", clear: "Borrar el progreso",
    confirmReset: "¿Borrar las marcas y las fechas de finalización y repaso de los tres cursos en este navegador, en todos los idiomas?",
    local: "Las marcas y las fechas se comparten entre idiomas y solo se guardan en este navegador, incluso si inicias sesión. Cualquiera que lo use puede verlas. No se guardan tus respuestas ni tus notas.",
    temporary: "Los cambios son temporales en esta pestaña. Las marcas anteriores pueden volver al recargar la página.", changed: "El progreso ha cambiado. Compruébalo e inténtalo de nuevo.",
    tools: "Comparar pasajes (en inglés)",
  },
  pt: {
    title: "Cursos para aprofundar o estudo da Bíblia", lesson: "Lição", observe: "O que você percebe no texto?",
    intro: "Escolha um curso de quatro lições. Leia a passagem na sua Bíblia ou em Bible.com. O texto bíblico incluído está em inglês.",
    progress: "Lições concluídas", mark: "Marcar como concluída", undo: "Desmarcar lição", next: "Continuar",
    review: "Revisar", reviewed: "Marcar como revisada", date: "Próxima revisão sugerida",
    reset: "Redefinir o progresso dos cursos", cancel: "Cancelar", clear: "Apagar o progresso",
    confirmReset: "Apagar as marcações e as datas de conclusão e revisão dos três cursos neste navegador, em todos os idiomas?",
    local: "As marcações e as datas valem para todos os idiomas e ficam apenas neste navegador, mesmo após o login. Quem usar o navegador poderá vê-las. Suas respostas e anotações não são salvas.",
    temporary: "As alterações são temporárias nesta aba. As marcações anteriores podem voltar ao recarregar a página.", changed: "O progresso mudou. Confira e tente novamente.",
    tools: "Comparar passagens (em inglês)",
  },
  fr: {
    title: "Approfondir la Bible", lesson: "Leçon", observe: "Que remarquez-vous dans ce texte ?",
    intro: "Choisissez un parcours de quatre leçons. Lisez le passage dans votre Bible ou sur Bible.com. Le texte biblique inclus est en anglais.",
    progress: "Leçons terminées", mark: "Marquer la leçon comme terminée", undo: "Décocher la leçon", next: "Continuer",
    review: "Relire", reviewed: "Marquer comme relue", date: "Prochaine relecture suggérée",
    reset: "Réinitialiser la progression des parcours", cancel: "Annuler", clear: "Effacer la progression",
    confirmReset: "Effacer les coches et les dates de fin et de relecture des trois parcours dans ce navigateur, pour toutes les langues ?",
    local: "Le suivi et les dates sont communs à toutes les langues et restent dans ce navigateur, même après connexion. Toute personne qui utilise ce navigateur peut les voir. Vos réponses et vos notes ne sont pas enregistrées.",
    temporary: "Les modifications sont temporaires dans cet onglet. Votre ancienne progression peut réapparaître au rechargement.", changed: "Votre progression a changé. Vérifiez-la et réessayez.",
    tools: "Comparer les passages (en anglais)",
  },
  sw: {
    title: "Kozi za kujifunza Biblia kwa kina", lesson: "Somo", observe: "Unaona nini katika kifungu hiki?",
    intro: "Chagua kozi yenye masomo manne. Soma kifungu katika Biblia yako au kwenye Bible.com. Maandiko yaliyo hapa ni ya Kiingereza.",
    progress: "Masomo yaliyokamilika", mark: "Weka alama ya kukamilisha somo", undo: "Ondoa alama ya kukamilisha", next: "Endelea",
    review: "Rudia", reviewed: "Weka alama ya kurudia somo", date: "Tarehe iliyopendekezwa ya kurudia",
    reset: "Futa alama za kozi", cancel: "Ghairi", clear: "Futa alama na tarehe",
    confirmReset: "Ungependa kufuta alama na tarehe za kukamilisha na kurudia masomo ya kozi zote tatu katika kivinjari hiki kwa lugha zote?",
    local: "Alama na tarehe ni zilezile katika lugha zote na huhifadhiwa katika kivinjari hiki pekee, hata ukiingia katika akaunti yako. Mtu yeyote anayetumia kivinjari hiki anaweza kuziona. Majibu na maelezo yako hayahifadhiwi.",
    temporary: "Mabadiliko ni ya muda tu katika kichupo hiki. Alama za awali zinaweza kurudi ukipakia ukurasa upya.", changed: "Alama zimebadilika. Zikague na ujaribu tena.",
    tools: "Linganisha vifungu (kwa Kiingereza)",
  },
  ar: {
    title: "دورات للتعمّق في الكتاب المقدّس", lesson: "الدرس", observe: "ماذا تلاحظ في النص؟",
    intro: "اختر دورة من أربعة دروس. اقرأ المقطع في كتابك المقدّس أو على موقع Bible.com. النصّ الكتابي المرفق باللغة الإنجليزية.",
    progress: "الدروس المكتملة", mark: "تسجيل الدرس كمكتمل", undo: "إلغاء علامة الإكمال", next: "متابعة",
    review: "مراجعة", reviewed: "تسجيل المراجعة", date: "الموعد المقترح للمراجعة التالية",
    reset: "إعادة ضبط التقدّم في الدورات", cancel: "إلغاء", clear: "مسح التقدّم",
    confirmReset: "هل تريد مسح علامات التقدّم وتواريخ الإكمال والمراجعة للدورات الثلاث بكل اللغات في هذا المتصفّح؟",
    local: "علامات التقدّم والتواريخ مشتركة بين اللغات وتُحفظ في هذا المتصفّح فقط، حتى بعد تسجيل الدخول. كل من يستخدمه يستطيع رؤيتها. لا تُحفظ إجاباتك أو ملاحظاتك.",
    temporary: "التغييرات مؤقتة في علامة التبويب هذه. قد تعود العلامات السابقة عند إعادة تحميل الصفحة.", changed: "تغيّرت علامات التقدّم. تحقّق منها ثم حاول مرة أخرى.",
    tools: "مقارنة المقاطع (بالإنجليزية)",
  },
} as const;
