import { createAdminClient } from "@/lib/supabase/admin";

const recentReports = new Map<string, { startedAt: number; count: number }>();
const windowMs = 60_000;
const maxReportsPerWindow = 10;

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = forwardedFor || request.headers.get("x-real-ip") || "anonymous";
  const now = Date.now();
  const current = recentReports.get(key);
  const report = current && now - current.startedAt < windowMs ? current : { startedAt: now, count: 0 };

  if (report.count >= maxReportsPerWindow) {
    return Response.json({ ok: false, error: "Too many error reports." }, { status: 429 });
  }

  report.count += 1;
  recentReports.set(key, report);

  try {
    const payload = await request.json() as Record<string, unknown>;
    const message = text(payload.message, 500);
    if (!message) return Response.json({ ok: false, error: "An error message is required." }, { status: 400 });

    const reportDetails = {
      message,
      digest: text(payload.digest, 120) || undefined,
      path: text(payload.path, 300) || undefined,
      stack: text(payload.stack, 2000) || undefined,
      userAgent: text(request.headers.get("user-agent"), 500) || undefined,
      reportedAt: new Date().toISOString(),
    };
    console.error("[GospelArrow] client error report", reportDetails);

    const admin = createAdminClient();
    if (admin) {
      const { error } = await admin.from("client_error_events").insert({
        message: reportDetails.message,
        digest: reportDetails.digest ?? null,
        path: reportDetails.path ?? null,
        stack: reportDetails.stack ?? null,
        user_agent: reportDetails.userAgent ?? null,
      });
      if (error) console.warn("[GospelArrow] could not persist client error report", error.message);
    }

    return Response.json({ ok: true }, { status: 202, headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ ok: false, error: "Invalid error report." }, { status: 400 });
  }
}
