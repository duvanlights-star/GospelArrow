export type ActivityItem = { id: string; author: string; avatar: string; action: string; label: string; time: string };

export function ActivityFeed({ activities }: { activities: ActivityItem[] }) {
  if (activities.length === 0) return <p className="rounded-lg border border-dashed border-white/15 p-5 text-sm leading-6 text-[var(--text-secondary)]">Approved activity will appear here. Be the first to share a talent or testimony.</p>;
  return <div className="space-y-4">{activities.map((item) => <div key={`${item.id}-${item.action}`} className="flex items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] font-bold text-black">{item.avatar}</div><div className="min-w-0"><p className="truncate text-sm"><strong>{item.author}</strong> {item.action}</p><p className="text-xs text-[var(--text-muted)]">{item.time} · {item.label}</p></div></div>)}</div>;
}
