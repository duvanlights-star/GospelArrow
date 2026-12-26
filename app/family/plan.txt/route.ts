import { familyPlan } from "@/lib/family/plan";

export const dynamic = "force-static";

export function GET() {
  return new Response(familyPlan(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="GospelArrow-family-bible-time.txt"',
      "X-Robots-Tag": "noindex",
    },
  });
}
