export type AccountStatus = "active" | "muted" | "suspended" | "disabled";

// Matches is_account_active() in account-status-enforcement.sql. A suspension
// without a valid end date stays restricted; muted/disabled never auto-expire.
export function effectiveAccountStatus(
  status: string | null | undefined,
  suspendedUntil: string | null | undefined,
  now = Date.now(),
): AccountStatus {
  if (status === "suspended") {
    const end = suspendedUntil ? Date.parse(suspendedUntil) : NaN;
    return Number.isFinite(end) && end <= now ? "active" : "suspended";
  }
  if (status === "muted" || status === "disabled") return status;
  return "active";
}
