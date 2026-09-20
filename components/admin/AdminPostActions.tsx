"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

export function AdminPostActions({ postId }: { postId: string }) {
  const [canManage, setCanManage] = useState(false);
  const [checking, setChecking] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function checkRole() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        setCanManage(profile?.role === "admin" || profile?.role === "moderator");
      }
      setChecking(false);
    }
    checkRole();
  }, []);

  async function deletePost() {
    if (!window.confirm("Delete this post permanently? Its comments, reactions, and reports will also be removed.")) return;
    setDeleting(true);
    const { data, error } = await createClient().from("posts").delete().eq("id", postId).select("id").maybeSingle();
    if (error) {
      window.alert(error.message);
      setDeleting(false);
      return;
    }
    if (!data) {
      window.alert("The post could not be deleted. Please refresh and try again.");
      setDeleting(false);
      return;
    }
    window.location.reload();
  }

  if (checking || !canManage) return null;
  return <button type="button" onClick={deletePost} disabled={deleting} title="Delete post permanently" aria-label="Delete post permanently" className="ml-1 inline-flex items-center gap-2 rounded-lg border border-red-400/40 border-l-red-400/60 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-60">{deleting && <Spinner label="Deleting post" />} Delete</button>;
}
