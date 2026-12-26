import { absoluteUrl } from "@/lib/seo";
import { localNumber, studyLabels } from "@/lib/discipleship/labels";
import { editionLink } from "@/lib/discipleship/scripture";
import { courses, type CourseId } from "./curriculum";
import { passageFor } from "./publication";
import { courseWords, translatedPath, type CourseLanguage } from "./language";
import { guides } from "./translations";

const books: Record<string, string> = {
  Genesis: "GEN", Mark: "MRK", Luke: "LUK", Acts: "ACT", "1 Corinthians": "1CO", "1 Peter": "1PE",
};

// Keep the guidance separate from the Bible text and include it before the
// reading in the lesson, in the narration and in the offline edition.
const care: Record<CourseLanguage, { heading: string; readings: Record<string, string> }> = {
  es: { heading: "Nota de lectura de GospelArrow", readings: {
    "Acts 2:32–41": "En Hechos 2:36–39, Pedro se dirige a quienes lo escuchan y habla del perdón. Sus palabras no justifican culpar al pueblo judío en su conjunto, ni entonces ni ahora.",
    "1 Peter 4:8–11": "Lee 1 Pedro 4:8 junto con los versículos 9–11, que hablan de la hospitalidad y el servicio mutuo. El amor nunca exige ocultar el daño causado ni impedir que alguien pida ayuda.",
  } },
  pt: { heading: "Nota de leitura do GospelArrow", readings: {
    "Acts 2:32–41": "Em Atos 2:36–39, Pedro se dirige às pessoas que o ouvem e fala de perdão. Suas palavras não justificam culpar o povo judeu como um todo, nem naquela época nem hoje.",
    "1 Peter 4:8–11": "Leia 1 Pedro 4:8 junto com os versículos 9–11, que falam de hospitalidade e serviço mútuo. O amor nunca exige encobrir o mal causado ou impedir que alguém peça ajuda.",
  } },
  fr: { heading: "Note de lecture de GospelArrow", readings: {
    "Acts 2:32–41": "En Actes 2:36–39, Pierre s’adresse aux personnes qui l’écoutent et parle du pardon. Ses paroles ne justifient aucune accusation collective contre le peuple juif, ni à l’époque ni aujourd’hui.",
    "1 Peter 4:8–11": "Lisez 1 Pierre 4:8 à la lumière des versets 9 à 11, qui parlent d’hospitalité et de service mutuel. L’amour n’exige jamais de dissimuler le mal commis ni d’empêcher quelqu’un de demander de l’aide.",
  } },
  sw: { heading: "Maelezo ya GospelArrow kuhusu kifungu", readings: {
    "Acts 2:32–41": "Katika Matendo ya Mitume 2:36–39, Petro anazungumza na watu wanaomsikiliza na anataja msamaha. Maneno yake hayatoi sababu ya kuwalaumu Wayahudi wote kwa pamoja, wakati huo au leo.",
    "1 Peter 4:8–11": "Soma 1 Petro 4:8 pamoja na mistari ya 9 hadi 11 kuhusu ukarimu na kutumikiana. Upendo haudai kamwe kuficha madhara yaliyosababishwa au kumzuia mtu kuomba msaada.",
  } },
  ar: { heading: "ملاحظة من GospelArrow حول القراءة", readings: {
    "Acts 2:32–41": "في سفر أعمال الرسل، الإصحاح الثاني، من الآية ٣٦ إلى الآية ٣٩، يخاطب بطرس من يسمعونه ويتحدّث عن المغفرة. كلامه لا يبرّر إلقاء اللوم على اليهود جميعًا، لا في ذلك الوقت ولا اليوم.",
    "1 Peter 4:8–11": "اقرأ الآية ٨ من الإصحاح الرابع في رسالة بطرس الأولى مع الآيات من ٩ إلى ١١ عن الضيافة وخدمة بعضنا بعضًا. المحبّة لا تتطلّب أبدًا التستّر على الأذى أو منع أحد من طلب المساعدة.",
  } },
};

export function localLesson(locale: CourseLanguage, course: CourseId, lesson: number) {
  const ui = courseWords[locale];
  const labels = studyLabels[locale];
  const english = courses[course].lessons[lesson - 1];
  const item = guides[locale][course].lessons[lesson - 1];
  const reference = english.passage.match(/^(.+) (\d+):(\d+)–(\d+)$/);
  if (!reference || !books[reference[1]]) throw new Error("Missing edition reference for " + english.passage);
  const [, book, chapter, first, last] = reference;
  const edition = editionLink(locale, books[book] + "." + chapter + "." + first + "-" + last);
  const path = translatedPath(locale, course, lesson);
  const text = care[locale].readings[english.passage];
  const note = text ? { heading: care[locale].heading, text } : undefined;
  const sections = [
    { heading: ui.observe, text: item.observe },
    { heading: labels.reflect, text: item.explore },
    { heading: labels.question, text: item.discuss },
    { heading: labels.practice, text: item.practice },
    { heading: labels.prayer, text: item.prayer },
  ];
  const narration = [item.title, item.reference, ...(note ? [note.heading, note.text] : []),
    ...sections.flatMap(row => [row.heading, row.text])];
  return { item, english, edition, path, note, sections, narration, verses: passageFor(english) };
}

export function translatedPack(locale: CourseLanguage, course: CourseId) {
  const volume = guides[locale][course];
  return [
    "GospelArrow · " + volume.title, courseWords[locale].intro,
    ...volume.lessons.flatMap((_, index) => {
      const reading = localLesson(locale, course, index + 1);
      return [
        courseWords[locale].lesson + " " + localNumber(locale, index + 1),
        reading.item.title,
        locale === "ar" ? reading.item.reference.replace(/[٠-٩:–]+$/, "\u2066$&\u2069") : reading.item.reference,
        ...(reading.note ? [reading.note.heading, reading.note.text] : []),
        reading.edition.url,
        reading.english.passage + " · World English Bible",
        reading.verses.map(verse => verse.number + " " + verse.text).join("\r\n"),
        ...reading.sections.flatMap(row => [row.heading, row.text]),
        absoluteUrl(reading.path),
      ];
    }),
    studyLabels[locale].recap,
  ].join("\r\n\r\n") + "\r\n";
}
