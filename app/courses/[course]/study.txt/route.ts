import { courseIds } from "@/lib/courses/curriculum";
import { isCourse, studyPack } from "@/lib/courses/publication";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return courseIds.map(course => ({ course }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!isCourse(course)) return new Response(null, { status: 404 });
  return new Response(studyPack(course), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="GospelArrow-${course}-study.txt"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
