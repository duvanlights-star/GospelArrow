import type { GuideLanguage } from "@/lib/gospel/languages";
import { labelFor, studyLabels } from "./labels";

export function deskLabels(language: GuideLanguage) {
  const t = labelFor(language);
  return {
    ...studyLabels(language),
    title: t("Bible study tools", "Herramientas de estudio bíblico", "Ferramentas de estudo bíblico", "Outils d’étude biblique", "Vifaa vya kujifunzia Biblia", "أدوات دراسة الكتاب المقدس"),
    intro: t("Follow a word across readings. Compare the speakers, the people they address and the response they invite.", "Busca una palabra en varias lecturas. Compara quién habla, a quién se dirige y qué respuesta invita a dar.", "Procure uma palavra em várias leituras. Compare quem fala, a quem se dirige e que resposta espera.", "Suivez un mot d’un texte à l’autre. Comparez les personnes qui parlent, leur auditoire et la réponse attendue.", "Fuatilia neno katika vifungu. Linganisha wasemaji, wasikilizaji na mwitikio wanaoutarajia.", "تتبّع كلمة في عدّة قراءات. قارن بين المتحدّثين ومن يخاطبونهم والاستجابة التي يدعون إليها."),
    find: t("Find a verse", "Buscar un versículo", "Buscar um versículo", "Trouver un verset", "Tafuta mstari", "ابحث عن آية"),
    search: t("Word, phrase or reference", "Palabra, frase o referencia en inglés", "Palavra, frase ou referência em inglês", "Mot, expression ou référence en anglais", "Neno, kifungu au rejea ya Kiingereza", "كلمة أو عبارة أو مرجع بالإنجليزية"),
    book: t("Book", "Libro", "Livro", "Livre", "Kitabu", "السفر"),
    books: t("All books", "Todos los libros", "Todos os livros", "Tous les livres", "Vitabu vyote", "كل الأسفار"),
    whole: t("Whole words", "Palabras completas", "Palavras inteiras", "Mots entiers", "Maneno kamili", "كلمات كاملة"),
    firstResult: t("Open as first", "Abrir como primero", "Abrir como primeira", "Ouvrir en premier", "Fungua kama cha kwanza", "افتح كمقطع أول"),
    secondResult: t("Open as second", "Abrir como segundo", "Abrir como segunda", "Ouvrir en deuxième", "Fungua kama cha pili", "افتح كمقطع ثانٍ"),
    clear: t("Clear search", "Borrar búsqueda", "Limpar busca", "Effacer la recherche", "Futa utafutaji", "امسح البحث"),
    more: t("Show more results", "Más resultados", "Mais resultados", "Plus de résultats", "Matokeo zaidi", "اعرض المزيد من النتائج"),
    searchHelp: t("Searches stay in this page. Choose a result to read the surrounding verses.", "La búsqueda queda en esta página. Elige un resultado para leer el contexto.", "A busca fica nesta página. Escolha um resultado para ler o contexto.", "La recherche reste sur cette page. Choisissez un résultat pour lire le contexte.", "Utafutaji unabaki hapa. Chagua matokeo usome muktadha.", "يبقى البحث في هذه الصفحة. اختر نتيجة لقراءة السياق."),
    failed: t("The new passages couldn’t load. Your study sheet is unchanged.", "No se pudo cargar el texto. Tu hoja sigue intacta.", "O texto não carregou. Sua folha não foi alterada.", "Le texte n’a pas pu être chargé. Votre fiche reste intacte.", "Matini haikupakiwa. Karatasi yako haijabadilika.", "تعذّر تحميل النص. لم تتغيّر ورقتك."),
    invalid: t("We couldn’t open that pair. Choose two different passages below.", "Elige dos pasajes diferentes.", "Escolha duas passagens diferentes.", "Choisissez deux passages différents.", "Chagua vifungu viwili tofauti.", "اختر مقطعين مختلفين."),
    results: t("Results", "Resultados", "Resultados", "Résultats", "Matokeo", "النتائج"),
    show: t("Showing", "Mostrando", "Exibindo", "Affichés", "Yanayoonyeshwa", "المعروض"),
    none: t("No verses found. Try fewer words or another book.", "Sin resultados. Prueba con menos palabras u otro libro.", "Nenhum resultado. Tente menos palavras ou outro livro.", "Aucun résultat. Essayez moins de mots ou un autre livre.", "Hakuna matokeo. Jaribu maneno machache au kitabu kingine.", "لا توجد نتائج. جرّب كلمات أقل أو سفرًا آخر."),
    download: t("Download study sheet", "Descargar hoja de estudio", "Baixar folha de estudo", "Télécharger la fiche", "Pakua karatasi", "نزّل ورقة الدراسة"),
    notes: t("My notes", "Mis notas", "Minhas notas", "Mes notes", "Maelezo yangu", "ملاحظاتي"),
    sheetHelp: t("Verses and notes stay on this page. Download a copy before leaving or reloading. Anyone with the file can read it.", "Los versículos y las notas quedan en esta página. Descarga una copia antes de salir o recargar. Quien tenga el archivo podrá leerlo.", "Versículos e notas ficam nesta página. Baixe uma cópia antes de sair ou recarregar. Quem tiver o arquivo poderá lê-lo.", "Les versets et les notes restent sur cette page. Téléchargez une copie avant de quitter ou de recharger. Toute personne ayant le fichier peut le lire.", "Mistari na maelezo yanabaki hapa. Pakua nakala kabla ya kuondoka au kupakia upya. Mwenye faili anaweza kuisoma.", "تبقى الآيات والملاحظات في هذه الصفحة. نزّل نسخة قبل المغادرة أو إعادة التحميل. يستطيع كل من لديه الملف قراءته."),
    emptySheet: t("Add a verse or write a note to make a text file.", "Añade un versículo o escribe una nota para crear el archivo.", "Adicione um versículo ou escreva uma nota para criar o arquivo.", "Ajoutez un verset ou une note pour créer un fichier texte.", "Ongeza mstari au maelezo ili kuunda faili.", "أضف آية أو ملاحظة لإنشاء ملف نصّي."),
  };
}
