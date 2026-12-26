import type { GuideLanguage } from "@/lib/gospel/languages";
import type { SessionId } from "./sessions";

export function studyPath(locale: GuideLanguage, id: SessionId) {
  return `/discipleship/${locale}/${id}` as const;
}

export function meetingPath(id: SessionId, host: GuideLanguage, guest: GuideLanguage = host === "en" ? "es" : "en") {
  return `/churches?session=${id}&host=${host}&guest=${guest}#meeting-plan` as const;
}
