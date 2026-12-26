import type { CourseId } from "@/lib/courses/curriculum";
import type { CourseLanguage } from "@/lib/courses/language";
import { localLesson } from "@/lib/courses/localized";
import { localNumber, studyLabels } from "@/lib/discipleship/labels";
import { editionLink } from "@/lib/discipleship/scripture";
import { languages, localeIds } from "@/lib/gospel/languages";
import { micahCare, prompts } from "./prompts";

// Only the five guides for the selected passage cross the client boundary.
function book(code: string, es: string, pt: string, fr: string, sw: string, ar: string) {
  return { code, es, pt, fr, sw, ar };
}
const books: Record<string, ReturnType<typeof book>> = {
  Genesis: book("GEN","Génesis","Gênesis","Genèse","Mwanzo","التكوين"),
  Philippians: book("PHP","Filipenses","Filipenses","Philippiens","Wafilipi","فيلبي"),
  "1 Corinthians": book("1CO","1 Corintios","1 Coríntios","1 Corinthiens","1 Wakorintho","كورنثوس الأولى"),
  John: book("JHN","Juan","João","Jean","Yohana","يوحنا"),
  Mark: book("MRK","Marcos","Marcos","Marc","Marko","مرقس"),
  Psalm: book("PSA","Salmo","Salmo","Psaume","Zaburi","المزمور"),
  Matthew: book("MAT","Mateo","Mateus","Matthieu","Mathayo","متى"),
  Luke: book("LUK","Lucas","Lucas","Luc","Luka","لوقا"),
  Ephesians: book("EPH","Efesios","Efésios","Éphésiens","Waefeso","أفسس"),
  Galatians: book("GAL","Gálatas","Gálatas","Galates","Wagalatia","غلاطية"),
  James: book("JAS","Santiago","Tiago","Jacques","Yakobo","يعقوب"),
  Proverbs: book("PRO","Proverbios","Provérbios","Proverbes","Mithali","أمثال"),
  Romans: book("ROM","Romanos","Romanos","Romains","Warumi","رومية"),
  Micah: book("MIC","Miqueas","Miqueias","Michée","Mika","ميخا"),
  Isaiah: book("ISA","Isaías","Isaías","Ésaïe","Isaya","إشعياء"),
  Acts: book("ACT","Hechos","Atos","Actes","Matendo ya Mitume","أعمال الرسل"),
  "2 Corinthians": book("2CO","2 Corintios","2 Coríntios","2 Corinthiens","2 Wakorintho","كورنثوس الثانية"),
  Revelation: book("REV","Apocalipsis","Apocalipse","Apocalypse","Ufunuo","رؤيا يوحنا"),
  Deuteronomy: book("DEU","Deuteronomio","Deuteronômio","Deutéronome","Kumbukumbu la Torati","تثنية"),
  Ruth: book("RUT","Rut","Rute","Ruth","Ruthu","راعوث"),
  Titus: book("TIT","Tito","Tito","Tite","Tito","تيطس"),
  Exodus: book("EXO","Éxodo","Êxodo","Exode","Kutoka","خروج"),
  Leviticus: book("LEV","Levítico","Levítico","Lévitique","Mambo ya Walawi","لاويين"),
  "1 John": book("1JN","1 Juan","1 João","1 Jean","1 Yohana","يوحنا الأولى"),
};

type Lesson = { course: CourseId; number: number };
function guideFor(locale: CourseLanguage, passage: string, lesson?: Lesson) {
  if (lesson) {
    const { item, edition, note } = localLesson(locale, lesson.course, lesson.number);
    return { reference: item.reference, edition, note: note?.text, question: item.observe, reflection: item.discuss };
  }
  const prompt = prompts[passage];
  const parts = passage.match(/^(.+) (\d+):(\d+)–(\d+)$/);
  if (!prompt || !parts || !books[parts[1]]) throw new Error("Missing study guide for " + passage);
  const [, name, chapter, first, last] = parts;
  const volume = books[name];
  const edition = editionLink(locale, volume.code + "." + chapter + "." + first + "-" + last);
  const [ch, start, end] = [chapter, first, last].map(n => localNumber(locale, Number(n)));
  return {
    reference: volume[locale] + " " + ch + ":" + start + "–" + end,
    edition, note: passage === "Micah 6:6–8" ? micahCare[locale] : undefined,
    question: prompt.question[locale], reflection: prompt.reflection[locale],
  };
}

export function studyLanguages(passage: string, lesson?: Lesson) {
  return localeIds.filter(locale => locale !== "en").map(locale => {
    const { name, dir, download, bible } = languages[locale];
    const { question: heading, read } = studyLabels[locale];
    return { locale, name, dir, download, bible, heading, read, ...guideFor(locale, passage, lesson) };
  });
}
export type StudyLanguage = ReturnType<typeof studyLanguages>[number];
