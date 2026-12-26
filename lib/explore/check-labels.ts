import type { GuideLanguage } from "@/lib/gospel/languages";

type Labels = {
  optional: string; title: string; help: string; check: string; retry: string;
  back: string; correct: string; again: string; evidence: string;
};

export const checkLabels: Record<GuideLanguage, Labels> = {
  en: {
    optional: "Optional",
    title: "Check your understanding",
    help: "Look back at the reading as often as you like. Your answer stays on this page.",
    check: "Check answer",
    retry: "Try again",
    back: "Back to the passage",
    correct: "That’s right.",
    again: "Take another look.",
    evidence: "Read verse # in context",
  },
  es: {
    optional: "Opcional",
    title: "Comprueba lo que has entendido",
    help: "Vuelve al pasaje cuando quieras. Tu respuesta se queda en esta página.",
    check: "Comprobar respuesta",
    retry: "Intentar de nuevo",
    back: "Volver al pasaje",
    correct: "¡Así es!",
    again: "Mira de nuevo.",
    evidence: "Leer el versículo # en su contexto",
  },
  pt: {
    optional: "Opcional",
    title: "Confira o que entendeu",
    help: "Releia a passagem quando quiser. Sua resposta fica apenas nesta página.",
    check: "Conferir resposta",
    retry: "Tentar de novo",
    back: "Voltar à passagem",
    correct: "Isso mesmo!",
    again: "Leia de novo.",
    evidence: "Ler o versículo # no contexto",
  },
  fr: {
    optional: "Facultatif",
    title: "Vérifiez votre compréhension",
    help: "Relisez le passage à votre rythme. Votre réponse reste sur cette page.",
    check: "Vérifier la réponse",
    retry: "Réessayer",
    back: "Revenir au passage",
    correct: "C’est juste !",
    again: "Regardez à nouveau.",
    evidence: "Relire le verset # dans son contexte",
  },
  sw: {
    optional: "Hiari",
    title: "Pima uelewa wako",
    help: "Soma kifungu tena wakati wowote. Jibu lako linabaki kwenye ukurasa huu tu.",
    check: "Angalia jibu",
    retry: "Jaribu tena",
    back: "Rudi kwenye kifungu",
    correct: "Uko sahihi!",
    again: "Angalia tena.",
    evidence: "Soma mstari wa # katika muktadha wake",
  },
  ar: {
    optional: "اختياري",
    title: "تحقّق من فهمك",
    help: "عُد إلى المقطع متى شئت. تبقى إجابتك في هذه الصفحة فقط.",
    check: "تحقّق من الإجابة",
    retry: "حاول مرّة أخرى",
    back: "العودة إلى المقطع",
    correct: "إجابة صحيحة!",
    again: "ألقِ نظرة أخرى.",
    evidence: "اقرأ الآية # في سياقها",
  },
};
