import { checkPublicHealth } from "@/lib/monitoring/health";
import { recoveryState } from "@/lib/monitoring/recovery";
import { createClient } from "@/lib/supabase/server";

async function loadRecoveryState() {
  try {
    const client = await createClient();
    const result = await client.rpc("gospelarrow_operations").abortSignal(AbortSignal.timeout(3000)).retry(false);
    return result.error ? null : recoveryState(result.data);
  } catch {
    return null;
  }
}

export async function OperationsStatus() {
  const [health, recovery] = await Promise.all([checkPublicHealth(), loadRecoveryState()]);
  const last = recovery?.last?.slice(0, 16).replace("T", " ");
  const issues = [
    { label: "Public site", value: health.status === "ok" ? "Healthy" : "Check service", ok: health.status === "ok",
      note: health.database !== "ok" ? "Database unavailable" : health.publicPosts !== "ok" ? "Post feed unavailable" : `Database and feed checked in ${health.durationMs} ms` },
    { label: "Database snapshots", value: recovery?.status ?? "Status unavailable", ok: recovery?.status === "On schedule",
      note: last ? `Last verified ${last} UTC · ${recovery?.copies} saved` : "Check the daily job in Supabase Cron." },
    { label: "Error reports · 24 hours", value: recovery ? String(recovery.errors24h) : "Unavailable", ok: recovery?.errors24h === 0,
      note: recovery?.errors24h ? "Review recent reports and hosting logs." : "Recorded rendering errors" },
  ];
  return (
    <section className="ga-surface mb-6 rounded-2xl p-5" aria-labelledby="operations-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="ga-display text-2xl text-[var(--cream)]" id="operations-title">Site health</h2>
        <a className="text-sm font-bold text-[var(--accent-hover)] hover:underline" href="https://github.com/duvanlights-star/GospelArrow/actions/workflows/uptime.yml" target="_blank" rel="noopener noreferrer">Uptime checks ↗</a>
      </div>
      <dl className="mt-4 grid gap-5 md:grid-cols-3">
        {issues.map(item => <div key={item.label}>
          <dt className="text-sm font-medium">{item.label}</dt>
          <dd className={`mt-1 text-lg font-bold ${item.ok ? "text-[var(--teal)]" : "text-[var(--coral)]"}`}>{item.value}</dd>
          <dd className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">{item.note}</dd>
        </div>)}
      </dl>
    </section>
  );
}
