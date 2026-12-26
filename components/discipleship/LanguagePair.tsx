"use client";

import Link from "next/link";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { GuideLanguage } from "@/lib/gospel/languages";
import type { SessionId } from "@/lib/discipleship/sessions";
import { meetingPath } from "@/lib/discipleship/paths";

type Choice = GuideLanguage | "";
const PairContext = createContext<{
  partner: Choice;
  setPartner: (choice: Choice) => void;
} | null>(null);

export function LanguagePair({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<Choice>("");
  return <PairContext.Provider value={{ partner, setPartner }}>{children}</PairContext.Provider>;
}

export function useLanguagePair() {
  const pair = useContext(PairContext);
  if (!pair) throw new Error("Missing course language context");
  return pair;
}

export function MeetingLink({ locale, id, children }: { locale: GuideLanguage; id: SessionId; children: ReactNode }) {
  const { partner } = useLanguagePair();
  return <Link href={meetingPath(id, locale, partner || undefined)} prefetch={false} hrefLang="en">{children}</Link>;
}
