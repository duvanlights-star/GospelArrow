import type { GuideLanguage } from "@/lib/gospel/languages";

type Labels = {
  course: string; start: string; session: string; read: string;
  reflect: string; question: string; practice: string; prayer: string;
  compare: string; single: string; save: string; gospel: string;
  churches: string; group: string; recap: string;
};

export const studyLabels: Record<GuideLanguage, Labels> = {
  en: {
    course: "Follow Jesus together", start: "Start a four-session Bible study", session: "Session",
    read: "Read the passage", reflect: "The passage in our words", question: "Think or talk together",
    practice: "Try this before you return", prayer: "An optional prayer",
    compare: "Add a second language", single: "One language", save: "Save all four sessions as text",
    gospel: "The good news of Jesus", churches: "Plan a study with another church",
    group: "Let each person read in their language. Take turns listening. Anyone can pass on a question or prayer.",
    recap: "When you meet again, ask what you noticed as you tried this. A question is welcome too.",
  },
  es: {
    course: "Sigamos a Jesús juntos", start: "Comienza un estudio bíblico de cuatro sesiones", session: "Sesión",
    read: "Lee el pasaje", reflect: "El pasaje en nuestras palabras", question: "Para reflexionar o conversar",
    practice: "Para practicar antes de volver", prayer: "Una oración opcional",
    compare: "Añadir un segundo idioma", single: "Un solo idioma", save: "Guardar las cuatro sesiones como texto",
    gospel: "La buena noticia de Jesús", churches: "Prepara un estudio con otra iglesia (en inglés)",
    group: "Que cada persona lea en su idioma. Escúchense por turnos. Cualquiera puede optar por no responder o no orar.",
    recap: "La próxima vez, conversen sobre lo que notaron al ponerlo en práctica. También pueden compartir sus preguntas.",
  },
  pt: {
    course: "Vamos seguir Jesus juntos", start: "Comece um estudo bíblico de quatro encontros", session: "Encontro",
    read: "Leia a passagem", reflect: "A passagem em nossas palavras", question: "Para refletir ou conversar",
    practice: "Para praticar antes de voltar", prayer: "Uma oração opcional",
    compare: "Adicionar um segundo idioma", single: "Um só idioma", save: "Salvar os quatro encontros como texto",
    gospel: "A boa notícia de Jesus", churches: "Planeje um estudo com outra igreja (em inglês)",
    group: "Cada pessoa pode ler em seu idioma. Ouçam uns aos outros. Quem preferir pode ficar em silêncio durante a conversa ou a oração.",
    recap: "No próximo encontro, conversem sobre o que perceberam ao colocar isso em prática. As perguntas também são bem-vindas.",
  },
  fr: {
    course: "Suivons Jésus ensemble", start: "Commencer une étude biblique en quatre rencontres", session: "Rencontre",
    read: "Lire le passage", reflect: "Le passage avec nos mots", question: "Pour réfléchir ou échanger",
    practice: "À essayer avant de revenir", prayer: "Une prière, si vous le souhaitez",
    compare: "Ajouter une deuxième langue", single: "Une seule langue", save: "Enregistrer les quatre rencontres au format texte",
    gospel: "La bonne nouvelle de Jésus", churches: "Préparer une rencontre avec une autre Église (en anglais)",
    group: "Chacun peut lire dans sa langue. Écoutez-vous à tour de rôle. Chacun est libre de ne pas répondre ou de ne pas prier.",
    recap: "À la prochaine rencontre, partagez ce que vous avez remarqué en essayant cette pratique. Les questions sont aussi les bienvenues.",
  },
  sw: {
    course: "Tumfuate Yesu pamoja", start: "Anza kujifunza Biblia katika vipindi vinne", session: "Kipindi",
    read: "Soma kifungu", reflect: "Kifungu kwa maneno yetu wenyewe", question: "Tafakari au jadilini pamoja",
    practice: "Jaribu kufanya hivi kabla ya kurudi", prayer: "Sala ya hiari",
    compare: "Ongeza lugha ya pili", single: "Lugha moja", save: "Hifadhi vipindi vyote vinne kama faili la maandishi",
    gospel: "Habari njema za Yesu", churches: "Panga kujifunza na kanisa lingine (kwa Kiingereza)",
    group: "Kila mtu asome kwa lugha yake. Sikilizaneni kwa zamu. Mtu yeyote anaweza kuchagua kutojibu swali au kutosali.",
    recap: "Mtakapokutana tena, zungumzieni yale mliyogundua mlipojaribu kufanya hivyo. Maswali pia yanakaribishwa.",
  },
  ar: {
    course: "لنتبع يسوع معًا", start: "ابدأ دراسة الكتاب المقدس في أربعة لقاءات", session: "اللقاء",
    read: "اقرأ المقطع", reflect: "المقطع بكلماتنا", question: "للتأمل أو الحوار معًا",
    practice: "جرّب هذا قبل أن تعود", prayer: "صلاة يمكنك أن تصلّيها إن شئت",
    compare: "أضف لغة ثانية", single: "لغة واحدة", save: "احفظ اللقاءات الأربعة كملف نصي",
    gospel: "الخبر السار عن يسوع", churches: "خطّط لدراسة مع كنيسة أخرى (بالإنجليزية)",
    group: "ليقرأ كل شخص بلغته. استمعوا بعضكم إلى بعض بالتناوب. لكل شخص حرية عدم الإجابة أو عدم المشاركة في الصلاة.",
    recap: "في اللقاء المقبل، تحدّثوا عمّا لاحظتموه عندما جرّبتم ذلك. ويمكنكم أيضًا طرح أسئلتكم.",
  },
};

export function localNumber(language: GuideLanguage, number: number) {
  return new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language).format(number);
}
