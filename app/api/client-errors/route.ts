import { isIP } from "node:net";
import { clientReport } from "@/lib/monitoring/client-report";
import { createAdminClient } from "@/lib/supabase/admin";
import { consumeDurableRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest, rateLimitKey, readLimitedJson, requestClientAddress, RequestBodyError } from "@/lib/security/request";

const windowSeconds = 60;
const maxReports = 10;
const maximumBodyBytes = 16 * 1024;
const recentReports = new Map<string, number>();
let windowStart = Date.now();

// Bound memory and database requests even when the shared limiter is offline.
function locallyAllowed(address: string) {
  const now = Date.now();
  if (now - windowStart >= windowSeconds * 1000) {
    recentReports.clear();
    windowStart = now;
  }
  const key = rateLimitKey(address) ?? address;
  const count = recentReports.get(key) ?? 0;
  if (count >= maxReports || (!count && recentReports.size >= 512)) return false;
  recentReports.set(key, count + 1);
  return true;
}

function rejectReport(error: string, status: number) {
  const headers = new Headers({ "cache-control": "no-store" });
  if (status === 429) headers.set("retry-after", String(windowSeconds));
  return Response.json({ ok: false, error }, { status, headers });
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (!isSameOriginRequest(request) || (site && site !== "same-origin")) {
    return rejectReport("Cross-site error reports are not accepted.", 403);
  }
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return rejectReport("Content-Type must be application/json.", 415);
  }

  const address = requestClientAddress(request);
  const key = isIP(address) ? address : "unknown-client";
  if (!locallyAllowed(key)) return rejectReport("Too many error reports.", 429);

  let parsed: unknown;
  try {
    parsed = await readLimitedJson(request, maximumBodyBytes);
  } catch (error) {
    if (error instanceof RequestBodyError) return rejectReport(error.message, error.status);
    return rejectReport("Invalid error report.", 400);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return rejectReport("Invalid error report.", 400);
  const payload = parsed as Record<string, unknown>;
  if (typeof payload.message !== "string" || !payload.message.trim()) {
    return rejectReport("An error message is required.", 400);
  }

  const signal = AbortSignal.timeout(3000);
  const limit = await consumeDurableRateLimit("client-errors-ip", key, maxReports, windowSeconds, signal)
    .catch(() => "unavailable");
  if (limit === "limited") return rejectReport("Too many error reports.", 429);

  const report = clientReport(payload);
  console.error("[GospelArrow] client error report", report);
  // Hosting logs remain available when optional error history is offline.
  if (!signal.aborted) {
    try {
      const admin = createAdminClient();
      if (admin) {
        const { error } = await admin.from("client_error_events").insert(report).abortSignal(signal).retry(false);
        if (error) console.warn("[GospelArrow] could not persist client error report");
      }
    } catch {
      console.warn("[GospelArrow] could not persist client error report");
    }
  }

  return Response.json({ ok: true }, { status: 202, headers: { "cache-control": "no-store" } });
}
