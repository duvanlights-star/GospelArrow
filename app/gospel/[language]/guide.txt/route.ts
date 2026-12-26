import { isLanguage, localeIds } from "@/lib/gospel/languages";
import { offlineGuide } from "@/lib/gospel/publication";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return localeIds.map(language => ({ language }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  if (!isLanguage(language)) return new Response(null, { status: 404 });
  return new Response(offlineGuide(language), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="GospelArrow-${language}.txt"`,
      "Content-Language": language,
      "X-Robots-Tag": "noindex",
    },
  });
}
