export function recoveryState(input: unknown, now = Date.now()) {
  if (!input || typeof input !== "object") return null;
  const { lastSnapshot, scheduled, copies, errors24h } = input as Record<string, unknown>;
  if (typeof scheduled !== "boolean" || typeof copies !== "number" || !Number.isSafeInteger(copies) || copies < 0 ||
      typeof errors24h !== "number" || !Number.isSafeInteger(errors24h) || errors24h < 0) return null;
  const date = typeof lastSnapshot === "string" ? Date.parse(lastSnapshot) : NaN;
  const valid = copies > 0 && Number.isFinite(date) && date <= now + 60_000;
  const status = !scheduled ? "Schedule inactive" : !valid ? "No verified snapshot" :
    now - date > 30 * 60 * 60 * 1000 ? "Snapshot overdue" : "On schedule";
  return { status, copies, errors24h, last: valid ? new Date(date).toISOString() : null };
}
