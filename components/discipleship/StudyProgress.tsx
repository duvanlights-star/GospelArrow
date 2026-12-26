"use client";

import Link from "next/link";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { localNumber } from "@/lib/discipleship/labels";
import { studyPath } from "@/lib/discipleship/paths";
import { createStudyProgress, nextStudy, type StudySnapshot } from "@/lib/discipleship/progress";
import { sessionIds, type SessionId } from "@/lib/discipleship/sessions";
import type { GuideLanguage } from "@/lib/gospel/languages";

const progress = createStudyProgress(() => window);
const serverSnapshot = () => null;
const labels = {
  en: {
    title: "Study progress", count: (n: string, total: string) => n + " of " + total + " complete",
    mark: "Mark session complete", undo: "Undo completion", next: "Next session",
    reset: "Reset progress", confirm: "Clear all session marks in this browser?", clear: "Clear progress", cancel: "Cancel",
    note: "Progress stays in this browser across languages, even when signed in. Anyone using this browser can see it.",
    temporary: "Changes are temporary in this tab. The browser couldn’t save them. Earlier marks may return when you reload.",
    changed: "Progress changed while you were deciding. Review it before clearing.",
  },
  es: {
    title: "Progreso del estudio", count: (n: string, total: string) => "Sesiones completadas · " + n + " de " + total,
    mark: "Marcar sesión como completada", undo: "Desmarcar sesión", next: "Siguiente sesión",
    reset: "Restablecer progreso", confirm: "¿Borrar todas las marcas de las sesiones en este navegador?", clear: "Borrar progreso", cancel: "Cancelar",
    note: "El progreso se guarda solo en este navegador para todos los idiomas, aunque inicies sesión. Quien use este navegador podrá verlo.",
    temporary: "Los cambios son temporales en esta pestaña. El navegador no pudo guardarlos. Las marcas anteriores pueden volver al recargar la página.",
    changed: "El progreso cambió mientras decidías. Revísalo antes de borrarlo.",
  },
  pt: {
    title: "Progresso do estudo", count: (n: string, total: string) => "Encontros concluídos · " + n + " de " + total,
    mark: "Marcar encontro como concluído", undo: "Desmarcar encontro", next: "Próximo encontro",
    reset: "Redefinir progresso", confirm: "Apagar todas as marcações dos encontros neste navegador?", clear: "Apagar progresso", cancel: "Cancelar",
    note: "Mesmo após o login, o progresso fica só neste navegador, em todos os idiomas. Quem usar o navegador poderá vê-lo.",
    temporary: "As mudanças são temporárias nesta aba. O navegador não conseguiu salvá-las. As marcações anteriores podem voltar ao recarregar a página.",
    changed: "O progresso mudou enquanto você decidia. Confira antes de apagá-lo.",
  },
  fr: {
    title: "Progression de l’étude", count: (n: string, total: string) => "Rencontres terminées · " + n + " sur " + total,
    mark: "Marquer la rencontre comme terminée", undo: "Annuler la validation", next: "Rencontre suivante",
    reset: "Réinitialiser la progression", confirm: "Effacer toute la progression de cette étude dans ce navigateur ?", clear: "Effacer la progression", cancel: "Annuler",
    note: "Même après connexion, la progression reste dans ce navigateur pour toutes les langues. Toute personne qui l’utilise peut la voir.",
    temporary: "Les changements sont temporaires dans cet onglet. Le navigateur n’a pas pu les enregistrer. L’ancienne progression peut réapparaître au rechargement.",
    changed: "La progression a changé entre-temps. Vérifiez-la avant de l’effacer.",
  },
  sw: {
    title: "Maendeleo ya masomo", count: (n: string, total: string) => "Umemaliza vipindi " + n + " kati ya " + total,
    mark: "Weka alama kuwa umemaliza kipindi", undo: "Ondoa alama ya kumaliza", next: "Kipindi kinachofuata",
    reset: "Anza upya", confirm: "Ungependa kufuta alama zote za vipindi kwenye kivinjari hiki?", clear: "Futa alama", cancel: "Ghairi",
    note: "Maendeleo yako yanabaki kwenye kivinjari hiki pekee kwa lugha zote, hata ukiingia katika akaunti. Wengine wanaokitumia wanaweza kuyaona.",
    temporary: "Mabadiliko ni ya muda tu kwenye kichupo hiki. Kivinjari hakikuweza kuyahifadhi. Alama za awali zinaweza kurudi ukipakia ukurasa upya.",
    changed: "Maendeleo yamebadilika. Yakague kabla ya kufuta alama.",
  },
  ar: {
    title: "تقدّم الدراسة", count: (n: string, total: string) => "اللقاءات المكتملة " + n + " من " + total,
    mark: "تحديد اللقاء كمكتمل", undo: "إلغاء علامة الإكمال", next: "اللقاء التالي",
    reset: "إعادة ضبط التقدّم", confirm: "هل تريد مسح علامات إكمال جميع اللقاءات في هذا المتصفح؟", clear: "مسح التقدّم", cancel: "إلغاء",
    note: "يُحفظ تقدّمك في هذا المتصفح فقط لجميع اللغات، حتى عند تسجيل الدخول. يمكن لأي شخص يستخدم هذا المتصفح رؤيته.",
    temporary: "التغييرات مؤقتة في علامة التبويب هذه. تعذّر على المتصفح حفظها. قد تظهر العلامات السابقة عند إعادة تحميل الصفحة.",
    changed: "تغيّر التقدّم أثناء انتظار التأكيد. راجعه قبل المسح.",
  },
};

export function StudyProgress({ locale, session }: { locale: GuideLanguage; session?: SessionId }) {
  const copy = labels[locale];
  const state = useSyncExternalStore(progress.subscribe, progress.snapshot, serverSnapshot);
  const completed = state?.completed ?? [];
  const marked = session && completed.includes(session);
  const next = session && state && nextStudy(session, completed);
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const pending = useRef<StudySnapshot | null>(null);
  const [changed, setChanged] = useState(false);

  function confirm() {
    if (!pending.current) return;
    setChanged(!progress.clear(pending.current));
    pending.current = null;
    dialog.current?.close();
    status.current?.focus({ preventScroll: true });
  }

  return (
    <section lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} aria-label={copy.title}
      className="ga-surface min-w-0 rounded-2xl p-4 text-start sm:px-5 print:hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="text-sm font-bold text-[var(--cream)]">{copy.title}</p>
        <p ref={status} role="status" tabIndex={-1} aria-atomic="true"
          className="flex min-h-9 flex-wrap items-center gap-2 rounded text-sm font-medium text-[var(--teal)]">
          <span aria-hidden="true" className="flex gap-1">
            {sessionIds.map(item => <span key={item} className={"h-1.5 w-5 rounded-full " + (completed.includes(item) ? "bg-[var(--teal)]" : "bg-white/20")} />)}
          </span>
          {state && copy.count(localNumber(locale, completed.length), localNumber(locale, sessionIds.length))}
        </p>
        {completed.length > 0 && <button type="button" className="min-h-11 text-sm text-[var(--text-secondary)] underline underline-offset-4 hover:text-white sm:ms-auto"
          onClick={() => {
            setChanged(false);
            pending.current = state;
            dialog.current?.showModal();
          }}>{copy.reset}</button>}
      </div>
      <p className="text-sm leading-6 text-[var(--text-secondary)]">{copy.note}</p>
      {state?.temporary && <p role="alert" className="mt-2 text-sm leading-6 text-[var(--coral)]">{copy.temporary}</p>}
      {changed && <p role="alert" className="mt-2 text-sm leading-6 text-[var(--coral)]">{copy.changed}</p>}
      {session && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" disabled={!state} onClick={() => {
            setChanged(false);
            progress.mark(session, !marked);
          }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-glow)] px-4 py-2 text-start text-sm font-bold text-[var(--teal)] hover:border-current disabled:opacity-70">
            <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full border border-current text-sm">{marked && "✓"}</span>
            {marked ? copy.undo : copy.mark}
          </button>
          {next && <Link href={{ pathname: studyPath(locale, next) }} prefetch={false}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline">
            {copy.next} · {localNumber(locale, sessionIds.indexOf(next) + 1)}
            <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
          </Link>}
        </div>
      )}
      <dialog ref={dialog} aria-labelledby={id} onClose={() => { pending.current = null; }}
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border border-white/15 bg-[var(--bg-secondary)] p-6 text-start text-white shadow-2xl backdrop:bg-black/70">
        <p id={id} className="text-lg font-semibold text-[var(--cream)]">{copy.confirm}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="min-h-11 rounded-xl border border-white/25 px-4 py-2 font-semibold hover:border-white" onClick={() => dialog.current?.close()}>{copy.cancel}</button>
          <button type="button" className="min-h-11 rounded-xl bg-[var(--coral)] px-4 py-2 font-bold text-black hover:brightness-110" onClick={confirm}>{copy.clear}</button>
        </div>
      </dialog>
    </section>
  );
}
