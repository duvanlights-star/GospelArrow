import { isLanguage, localeIds } from "@/lib/gospel/languages";
import { courseText } from "@/lib/discipleship/course";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return localeIds.map(language => ({ language }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  if (!isLanguage(language)) return new Response(null, { status: 404 });
  return new Response(courseText(language), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="GospelArrow-study-${language}.txt"`,
      "Content-Language": language,
      "X-Robots-Tag": "noindex",
    },
  });
}
