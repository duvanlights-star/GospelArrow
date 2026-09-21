import { createAdminClient } from "@/lib/supabase/admin";
import { consumeDurableRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest, readLimitedJson, requestClientAddress, RequestBodyError } from "@/lib/security/request";

const recentReports = new Map<string, { startedAt: number; count: number }>();
const windowMs = 60_000;
const maxReportsPerWindow = 10;
const maximumBodyBytes = 16 * 1024;

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  const json = (payload: Record<string, unknown>, status: number) => Response.json(payload, {
    status,
    headers: { "cache-control": "no-store" },
  });

  if (!isSameOriginRequest(request)) return json({ ok: false, error: "Cross-site error reports are not accepted." }, 403);

  const key = requestClientAddress(request);
  const durableLimit = await consumeDurableRateLimit("client-errors-ip", key, maxReportsPerWindow, windowMs / 1000);
  if (durableLimit === "limited") return json({ ok: false, error: "Too many error reports." }, 429);

  const now = Date.now();
  const current = recentReports.get(key);
  const report = current && now - current.startedAt < windowMs ? current : { startedAt: now, count: 0 };

  if (report.count >= maxReportsPerWindow) {
    return json({ ok: false, error: "Too many error reports." }, 429);
  }

  report.count += 1;
  recentReports.set(key, report);

  try {
    const parsed = await readLimitedJson(request, maximumBodyBytes);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return json({ ok: false, error: "Invalid error report." }, 400);
    const payload = parsed as Record<string, unknown>;
    const message = text(payload.message, 500);
    if (!message) return json({ ok: false, error: "An error message is required." }, 400);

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

    return json({ ok: true }, 202);
  } catch (error) {
    if (error instanceof RequestBodyError) return json({ ok: false, error: error.message }, error.status);
    return json({ ok: false, error: "Invalid error report." }, 400);
  }
}
