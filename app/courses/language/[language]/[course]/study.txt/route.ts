import { translatedLocales } from "@/lib/courses/alternates";
import { isLanguage } from "@/lib/gospel/languages";
import { courseIds } from "@/lib/courses/curriculum";
import { isCourse } from "@/lib/courses/publication";
import { translatedPack } from "@/lib/courses/localized";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return translatedLocales.flatMap(language => courseIds.map(course => ({ language, course })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ language: string; course: string }> }) {
  const { language, course } = await params;
  if (!isLanguage(language) || language === "en" || !isCourse(course)) return new Response(null, { status: 404 });
  return new Response(translatedPack(language, course), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="GospelArrow-${course}-${language}.txt"`,
      "Content-Language": language,
      "X-Robots-Tag": "noindex",
    },
  });
}
