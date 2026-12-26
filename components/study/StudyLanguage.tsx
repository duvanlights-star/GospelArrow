"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { RememberLanguage } from "@/components/courses/RememberLanguage";
import { studyLanguage } from "@/lib/courses/study-language";
import { isLanguage, languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { studyLabels } from "@/lib/study/labels";
import { withLanguage } from "@/lib/study/navigation";

type SelectLanguage = (language: GuideLanguage) => void;
const LanguageChoice = createContext<[GuideLanguage, SelectLanguage, SelectLanguage] | null>(null);

export function GuideLanguageProvider({ children, linked }: { children: React.ReactNode; linked?: GuideLanguage }) {
  const active = useSyncExternalStore(studyLanguage.subscribe, studyLanguage.active, () => "en" as const);
  const [override, setOverride] = useState(linked);
  function choose(code: GuideLanguage) {
    setOverride(undefined);
    studyLanguage.select(code);
  }
  // Restoring a draft can switch this page without changing preferences in other tabs or guides.
  return <LanguageChoice.Provider value={[override ?? active, choose, setOverride]}>{children}</LanguageChoice.Provider>;
}

export function useGuideLanguage() {
  const choice = useContext(LanguageChoice);
  if (!choice) throw new Error("Missing study language provider");
  return choice;
}

export function StudyLanguagePicker({ path, questions }: { path: string; questions?: boolean }) {
  const [language, choose] = useGuideLanguage();
  const labels = studyLabels(language);
  return <div lang={language} dir={labels.dir}>
    <label className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold text-[var(--teal)]">
      {questions ? labels.questions : labels.language}
      <select className="ga-control min-h-11 min-w-0 max-w-full rounded-xl px-3 text-base text-[var(--cream)]"
        value={language} onChange={event => {
          const next = event.target.value;
          if (!isLanguage(next)) return;
          choose(next);
          window.history.replaceState(null, "", withLanguage(path, next));
        }}>
        {localeIds.map(code => <option key={code} value={code} dir={languages[code].dir} lang={code}>{languages[code].name}</option>)}
      </select>
    </label>
    <RememberLanguage key={language} locale={language} />
  </div>;
}
