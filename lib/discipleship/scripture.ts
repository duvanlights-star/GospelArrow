import type { GuideLanguage } from "@/lib/gospel/languages";
import type { SessionId } from "./sessions";

// Bible.com hosts these editions. Only the public passage address is used.
// The embedded and downloaded Scripture remains the local World English Bible.
const editions = {
  es: [149, "RVR1960"], pt: [129, "NVI"], fr: [93, "LSG"],
  sw: [1818, "SRUV"], ar: [13, "AVD"],
} as const;
const references: Record<SessionId, string> = {
  follow: "JHN.1.35-42", pray: "LUK.11.1-4", serve: "LUK.10.25-37", witness: "1PE.3.15-16",
};

export function scriptureLink(locale: GuideLanguage, session: SessionId) {
  return locale === "en" ? null : editionLink(locale, references[session]);
}

export function editionLink(locale: Exclude<GuideLanguage, "en">, reference: string) {
  const [edition, code] = editions[locale];
  return { code, url: `https://www.bible.com/${locale}/bible/${edition}/${reference}.${code}` };
}
