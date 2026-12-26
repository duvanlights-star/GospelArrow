"use client";

import { useState, useSyncExternalStore } from "react";
import { studyLanguage } from "@/lib/courses/study-language";
import { languages, type GuideLanguage } from "@/lib/gospel/languages";

const labels = {
  en: ["Remember English for study in this browser", "Couldn’t change your saved language. Check browser storage."],
  es: ["Recordar el español para estudiar en este navegador", "No se pudo cambiar el idioma guardado. Revisa el almacenamiento del navegador."],
  pt: ["Lembrar o português para estudar neste navegador", "Não foi possível alterar o idioma salvo. Verifique o armazenamento do navegador."],
  fr: ["Mémoriser le français pour mes études dans ce navigateur", "Impossible de modifier la langue enregistrée. Vérifiez le stockage du navigateur."],
  sw: ["Kumbuka Kiswahili kwa masomo katika kivinjari hiki", "Lugha iliyohifadhiwa haikubadilishwa. Angalia hifadhi ya kivinjari."],
  ar: ["تذكّر العربية للدراسة في هذا المتصفّح", "تعذّر تغيير اللغة المحفوظة. تحقّق من إعدادات التخزين في المتصفّح."],
};

export function RememberLanguage({ locale }: { locale: GuideLanguage }) {
  const saved = useSyncExternalStore(studyLanguage.subscribe, studyLanguage.saved, () => null);
  const [failed, setFailed] = useState(false);
  return <div dir={languages[locale].dir} lang={locale} className="text-sm leading-5 text-[var(--text-secondary)] print:hidden">
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 py-2">
      <input type="checkbox" className="size-4 shrink-0 accent-[var(--teal)]" checked={saved === locale}
        onChange={event => setFailed(!studyLanguage.remember(locale, event.target.checked))} />
      {labels[locale][0]}
    </label>
    {failed && <p role="alert">{labels[locale][1]}</p>}
  </div>;
}
