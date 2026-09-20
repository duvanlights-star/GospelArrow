"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";
import { useAccountStatus } from "@/lib/account/use-account-status";

type ProfileStatus = { account_status: "active" | "muted" | "suspended" | "disabled"; suspended_until: string | null };

export function AccountAppealForm() {
  const [status, setStatus] = useState<ProfileStatus | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const effectiveStatus = useAccountStatus(status?.account_status, status?.suspended_until);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const { data } = await supabase.from("profiles").select("account_status,suspended_until").eq("id", user.id).maybeSingle();
      setStatus(data as ProfileStatus | null);
      setLoading(false);
    }
    load();
  }, []);

  async function submit() {
    if (reason.trim().length < 10) { setMessage("Please explain your appeal in at least 10 characters."); return; }
    setSaving(true);
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setMessage("Please sign in to submit an appeal."); setSaving(false); return; }
    const { error } = await supabase.from("appeals").insert({ user_id: user.id, reason: reason.trim() });
    setMessage(error ? error.message : "Appeal submitted for review.");
    if (!error) setReason("");
    setSaving(false);
  }

  if (loading || !status || effectiveStatus === "active") return null;
  const temporary = status.account_status === "suspended" && status.suspended_until;
  return <section id="account-appeal" className="mb-8 scroll-mt-24 max-w-3xl rounded-2xl border border-amber-400/20 bg-amber-400/5 p-6">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Account access</p>
    <h2 className="mt-2 text-xl font-bold">{temporary ? "Your account is temporarily suspended" : status.account_status === "muted" ? "Your account is muted" : "Your account is disabled"}</h2>
    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{temporary ? `Your suspension ends ${new Date(status.suspended_until!).toLocaleString()}.` : "You can still view the site, but community actions are currently unavailable."} If you believe this was a mistake, you can appeal below.</p>
    <textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={2000} rows={4} placeholder="Explain why you are appealing..." className="mt-4 w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm text-white placeholder:text-[var(--text-muted)]" />
    <div className="mt-3 flex items-center gap-3"><button type="button" onClick={submit} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-bold text-black disabled:opacity-60">{saving ? <><Spinner label="Submitting appeal" /> Submitting...</> : "Submit appeal"}</button>{message && <p role="status" className="text-sm text-[var(--text-secondary)]">{message}</p>}</div>
  </section>;
}
