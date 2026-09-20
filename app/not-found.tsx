import Link from "next/link";

export default function NotFound() { return <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-6 text-center"><div><p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">404</p><h1 className="mt-3 text-3xl font-bold">Page not found</h1><p className="mt-2 text-[var(--text-secondary)]">The GospelArrow page you requested does not exist.</p><Link href="/" className="mt-6 inline-block rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-black">Return home</Link></div></div>; }
