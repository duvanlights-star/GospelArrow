import { devotions } from "@/lib/learn/devotions";
import { dailyReading } from "@/lib/learn/reading-schedule";
import { getPassage } from "@/lib/learn/readings";
import { studies } from "@/lib/explore/checks";
import { offlineReading } from "@/lib/learning/offline";

// Plain text also works without client scripts. No accounts, notes or preferences.
export function GET(request: Request) {
  const keys = new URL(request.url).searchParams.getAll("reading");
  const reading = keys.length === 0 ? dailyReading().devotion
    : keys.length === 1 ? devotions.find(entry => entry.slug === keys[0]) : undefined;
  if (!reading) return new Response("This reading is unavailable.", { status: 404 });
  const verses = getPassage(reading.passage);
  const study = studies[reading.passage];
  if (!verses || !study) return new Response("Reading unavailable.", { status: 503 });
  return new Response(offlineReading(reading, verses, study), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'inline; filename="gospelarrow-' + reading.slug + '.txt"',
      "Cache-Control": "no-store",
    },
  });
}
