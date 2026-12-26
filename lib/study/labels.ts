import type { GuideLanguage } from "@/lib/gospel/languages";

export function labelFor(language: GuideLanguage) {
  return (en: string, es: string, pt: string, fr: string, sw: string, ar: string) =>
    ({ en, es, pt, fr, sw, ar })[language];
}

export function studyLabels(language: GuideLanguage) {
  const t = labelFor(language);
  return {
    dir: language === "ar" ? "rtl" : "ltr",
    arrow: language === "ar" ? "←" : "→",
    language: t("Study language", "Idioma de estudio", "Idioma de estudo", "Langue d’étude", "Lugha ya kujifunzia", "لغة الدراسة"),
    questions: t("Study questions", "Preguntas de estudio", "Perguntas de estudo", "Questions d’étude", "Maswali ya kujifunzia", "أسئلة الدراسة"),
    web: t("The Bible text is in English.", "El texto bíblico está en inglés.", "O texto bíblico está em inglês.", "Le texte biblique est en anglais.", "Maandiko ya Biblia yako kwa Kiingereza.", "النص الكتابي باللغة الإنجليزية."),
    compare: t("Compare passages", "Comparar pasajes", "Comparar passagens", "Comparer les passages", "Linganisha vifungu", "قارن المقاطع"),
    compareWith: t("Compare with", "Comparar con", "Comparar com", "Comparer avec", "Linganisha na", "قارن مع"),
    choose: t("Choose another passage", "Elige otro pasaje", "Escolha outra passagem", "Choisir un autre passage", "Chagua kifungu kingine", "اختر مقطعًا آخر"),
    connection: t("Old and New Testaments", "Antiguo y Nuevo Testamento", "Antigo e Novo Testamentos", "Ancien et Nouveau Testaments", "Agano la Kale na Agano Jipya", "العهد القديم والعهد الجديد"),
    and: t("and", "y", "e", "et", "na", "و"),
    interpretation: t("A closer look", "Para profundizar", "Para aprofundar", "Pour approfondir", "Tuchunguze zaidi", "نظرة أعمق"),
    family: t("For families", "En familia", "Em família", "En famille", "Kwa familia", "للعائلة"),
    group: t("For groups", "En grupo", "Em grupo", "En groupe", "Kwa vikundi", "للمجموعة"),
    keep: t("Keep exploring", "Seguir explorando", "Continuar explorando", "Poursuivre l’exploration", "Endelea kuchunguza", "تابع الاستكشاف"),
    deeper: t("Deeper Bible courses", "Cursos bíblicos avanzados", "Cursos bíblicos avançados", "Cours bibliques approfondis", "Kozi za kina za Biblia", "دروس كتابية متعمّقة"),
    allCourses: t("All Bible courses", "Todos los cursos bíblicos", "Todos os cursos bíblicos", "Tous les cours bibliques", "Kozi zote za Biblia", "كل الدروس الكتابية"),
    lesson: t("Lesson", "Lección", "Lição", "Leçon", "Somo", "الدرس"),
    listen: t("Read or listen to this lesson", "Leer o escuchar esta lección", "Ler ou ouvir esta lição", "Lire ou écouter cette leçon", "Soma au sikiliza somo hili", "اقرأ هذا الدرس أو استمع إليه"),
    voices: t("Choose a guide language. Listening uses voices available on your device.", "Elige el idioma de la guía. Se usan las voces del dispositivo.", "Escolha o idioma do guia. Usamos as vozes do dispositivo.", "Choisissez une langue. L’écoute utilise les voix de votre appareil.", "Chagua lugha ya mwongozo. Sauti zinatoka kwenye kifaa chako.", "اختر لغة الدليل. تعتمد القراءة الصوتية على الأصوات المتاحة في جهازك."),
    note: t("GospelArrow reading note", "Nota de lectura de GospelArrow", "Nota de leitura do GospelArrow", "Note de lecture de GospelArrow", "Dokezo la GospelArrow", "ملاحظة للقراءة من GospelArrow"),
    today: t("My Day with God", "Mi día con Dios", "Meu dia com Deus", "Ma journée avec Dieu", "Siku yangu na Mungu", "يومي مع الله"),
    path: t("My learning path", "Mi ruta de aprendizaje", "Meu percurso de estudo", "Mon parcours d’étude", "Safari yangu ya kujifunza", "مسار تعلّمي"),
    memorise: t("Memorise", "Memorizar", "Memorizar", "Mémoriser", "Kariri", "احفظ"),
    memory: t("Memorise Scripture", "Memorizar las Escrituras", "Memorizar as Escrituras", "Mémoriser les Écritures", "Kariri Maandiko", "حفظ الكتاب المقدس"),
    explore: t("Explore", "Explorar", "Explorar", "Explorer", "Chunguza", "استكشف"),
    explorer: t("Scripture explorer", "Explorador bíblico", "Explorador bíblico", "Explorateur biblique", "Chunguza Maandiko", "مستكشف الكتاب المقدس"),
    copyVerse: t("Copy verse link", "Copiar enlace al versículo", "Copiar link do versículo", "Copier le lien du verset", "Nakili kiungo cha mstari", "انسخ رابط الآية"),
    copyPair: t("Copy link to these passages", "Copiar enlace a estos pasajes", "Copiar link dessas passagens", "Copier le lien des passages", "Nakili kiungo cha vifungu hivi", "انسخ رابط المقطعين"),
    first: t("First passage", "Primer pasaje", "Primeira passagem", "Premier passage", "Kifungu cha kwanza", "المقطع الأول"),
    second: t("Second passage", "Segundo pasaje", "Segunda passagem", "Deuxième passage", "Kifungu cha pili", "المقطع الثاني"),
    guided: t("Guided comparison", "Comparación guiada", "Comparação guiada", "Comparaison guidée", "Ulinganisho ulioongozwa", "مقارنة موجّهة"),
    custom: t("Custom passages", "Pasajes elegidos", "Passagens escolhidas", "Passages choisis", "Vifungu ulivyochagua", "المقاطع المختارة"),
    swap: t("Swap passages", "Intercambiar pasajes", "Trocar passagens", "Permuter les passages", "Badilisha mpangilio", "بدّل ترتيب المقطعين"),
    newTab: t("in a new tab", "en otra pestaña", "em outra aba", "dans un nouvel onglet", "katika kichupo kipya", "في علامة تبويب جديدة"),
    thisPassage: t("this passage", "este pasaje", "esta passagem", "ce passage", "kifungu hiki", "هذا المقطع"),
    sheet: t("My study sheet", "Mi hoja de estudio", "Minha folha de estudo", "Ma fiche d’étude", "Karatasi yangu ya kujifunzia", "ورقة دراستي"),
    add: t("Use + to add a verse to your study sheet. The copied link opens just the two readings.", "Usa + para añadir un versículo a tu hoja. El enlace no incluye notas.", "Use + para incluir um versículo na folha. O link não inclui anotações.", "Utilisez + pour ajouter un verset à la fiche. Le lien ne contient pas vos notes.", "Tumia + kuongeza mstari kwenye karatasi. Kiungo hakina maelezo yako.", "استخدم + لإضافة آية إلى ورقتك. لا يتضمّن الرابط ملاحظاتك."),
    customQuestion: t("Who is speaking to whom in each reading? Where do the two passages agree, and what would be lost if we treated them as identical?", "¿Quién habla y a quién en cada lectura? ¿Qué tienen en común los dos pasajes y en qué se diferencian?", "Quem fala e com quem em cada leitura? Em que as passagens concordam e em que diferem?", "Qui parle et à qui dans chaque lecture ? Quels sont les points communs et les différences ?", "Ni nani anayezungumza na nani katika kila kifungu? Vinafanana na kutofautiana vipi?", "من يتحدّث وإلى من في كل مقطع؟ فيم يتّفق المقطعان وفيم يختلفان؟"),
    retry: t("Try again", "Reintentar", "Tentar novamente", "Réessayer", "Jaribu tena", "حاول مرة أخرى"),
    loading: t("Loading the guide…", "Cargando la guía…", "Carregando o guia…", "Chargement du guide…", "Inapakia mwongozo…", "جارٍ تحميل الدليل…"),
    remove: t("Remove", "Quitar", "Remover", "Retirer", "Ondoa", "إزالة"),
    chapter: t("Read the full chapter on Bible Gateway", "Leer el capítulo completo en Bible Gateway", "Ler o capítulo no Bible Gateway", "Lire le chapitre sur Bible Gateway", "Soma sura nzima kwenye Bible Gateway", "اقرأ الإصحاح كاملًا على Bible Gateway"),
  };
}
