"use client";

import { useEffect, useState } from "react";
import { categoryLabel } from "@/lib/data/categories";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type HiddenPost = { id: string; title: string; type: string; category: string; created_at: string; description: string };

export function HiddenPosts() {
  const [posts, setPosts] = useState<HiddenPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await createClient().from("posts").select("id,title,type,category,created_at,description").eq("status", "hidden").order("created_at", { ascending: false }).limit(100);
    if (error) setMessage(error.message);
    setPosts(data ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function restore(id: string) {
    setBusyId(id);
    const { error } = await createClient().from("posts").update({ status: "approved" }).eq("id", id);
    if (error) setMessage(error.message);
    else {
      setMessage("Post restored and visible to the community.");
      setPosts((current) => current.filter((post) => post.id !== id));
    }
    setBusyId(null);
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this post permanently? Its comments, reactions, and reports will also be removed.")) return;
    setBusyId(id);
    const { data, error } = await createClient().from("posts").delete().eq("id", id).select("id").maybeSingle();
    if (error) setMessage(error.message);
    else if (!data) setMessage("The post could not be deleted. Please refresh and try again.");
    else {
      setMessage("Post deleted permanently.");
      setPosts((current) => current.filter((post) => post.id !== id));
    }
    setBusyId(null);
  }

  if (loading) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-sm text-[var(--text-secondary)]"><Spinner label="Loading hidden posts" /> Loading hidden posts...</div>;

  return <section className="mt-10">
    <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Archive</p><h2 className="mt-1 text-2xl font-bold">Hidden posts</h2></div><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--text-muted)]">{posts.length}</span></div>
    {message && <p role="status" className="mb-4 rounded-lg border border-white/10 bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-secondary)]">{message}</p>}
    {posts.length === 0 ? <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-secondary)]">No hidden posts.</div> : <div className="space-y-4">{posts.map((post) => <article key={post.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-[var(--accent)]">{post.type} · {categoryLabel(post.category)}</p><h3 className="mt-2 text-xl font-bold">{post.title}</h3><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{post.description}</p></div><time className="text-xs text-[var(--text-muted)]">{new Date(post.created_at).toLocaleDateString()}</time></div><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => restore(post.id)} disabled={busyId !== null} className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-3 py-2 text-xs font-bold text-black disabled:opacity-60">{busyId === post.id ? <Spinner label="Restoring post" /> : null}Restore</button><button type="button" onClick={() => remove(post.id)} disabled={busyId !== null} className="inline-flex items-center gap-2 rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300 disabled:opacity-60">{busyId === post.id ? <Spinner label="Deleting post" /> : null}Delete post</button></div></article>)}</div>}
  </section>;
}
