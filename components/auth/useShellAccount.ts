"use client";

import { createContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { AccountStatus } from "@/lib/account/status";
import { createClient } from "@/lib/supabase/client";

type ShellProfile = {
  display_name: string | null;
  avatar_url: string | null;
  role: "member" | "moderator" | "admin";
  account_status: AccountStatus;
  suspended_until: string | null;
};

// Only the shell needs the profile. Cards receive a UI permission flag, and
// the database still authorizes each moderation action.
export const StaffContext = createContext(false);
export type ShellAccount = { user: User; profile: ShellProfile | null } | null | undefined;

export function useShellAccount() {
  const [account, setAccount] = useState<ShellAccount>(undefined);

  useEffect(() => {
    const client = createClient();
    let user: User | null = null;
    let sequence = 0;
    let timer: number | undefined;

    function refresh() {
      window.clearTimeout(timer);
      const request = ++sequence;
      const current = user;
      if (!current) return;
      // Run outside Supabase's auth callback and merge same-turn updates.
      timer = window.setTimeout(async () => {
        const { data: profile } = await client.from("profiles")
          .select("display_name,avatar_url,role,account_status,suspended_until")
          .eq("id", current.id).maybeSingle();
        if (sequence === request) setAccount({ user: current, profile });
      }, 0);
    }

    // INITIAL_SESSION covers the first visit without a separate getSession().
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      user = session?.user ?? null;
      const current = user;
      setAccount(previous => current
        ? { user: current, profile: previous?.user.id === current.id ? previous.profile : null }
        : null);
      refresh();
    });
    window.addEventListener("gospelarrow-profile-updated", refresh);
    return () => {
      sequence++;
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
      window.removeEventListener("gospelarrow-profile-updated", refresh);
    };
  }, []);

  return account;
}
