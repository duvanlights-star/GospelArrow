import Link from "next/link";
import { CommunityChat } from "@/components/community/CommunityChat";
import { CommunityIcon } from "@/components/ui/Icons";
import type { CommunityConfig } from "@/lib/discord/community";

function VoiceIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></svg>;
}

function CalendarIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.5 3v3m11-3v3M4 9h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5Z" /></svg>;
}

function gatheringTime(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone }).format(new Date(value));
}

export function CommunityHub({ config }: { config: CommunityConfig }) {
  const serverUrl = config.serverId ? `https://discord.com/channels/${config.serverId}` : config.inviteUrl;
  const gatheringUrl = config.serverId && config.nextGathering?.roomId
    ? `https://discord.com/channels/${config.serverId}/${config.nextGathering.roomId}`
    : serverUrl;

  return <div className="mx-auto w-full max-w-6xl">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--sky)]/20 bg-gradient-to-r from-[var(--sky-glow)] via-white/[0.025] to-[var(--teal-glow)] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.1)]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--teal)]/25 bg-[var(--teal-glow)] text-[var(--teal)]"><CommunityIcon className="h-6 w-6" /></span>
        <div><h1 className="text-xl font-bold tracking-tight">A place to belong</h1><p className="mt-1 text-sm text-[var(--text-muted)]">Fellowship Chat is the main conversation. Discord is available when you want to gather live.</p></div>
      </div>
      {serverUrl && <a href={serverUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-[#5865f2]/40 bg-[#5865f2]/10 px-4 py-2.5 text-sm font-bold text-[#c7ccff] transition hover:bg-[#5865f2]/20">Discord voice &amp; events <span aria-hidden="true">↗</span></a>}
    </div>

    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <CommunityChat />

      <aside className="space-y-5">
        <section className="rounded-2xl border border-[var(--accent)]/25 bg-gradient-to-br from-[var(--accent-glow)] via-[var(--bg-secondary)] to-[var(--teal-glow)] p-5 shadow-[0_14px_35px_rgba(0,0,0,0.1)]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-hover)]"><CalendarIcon /></span>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Next gathering</p>
          {config.nextGathering ? <>
            <h2 className="mt-1 text-lg font-bold">{config.nextGathering.title}</h2>
            <time dateTime={config.nextGathering.startsAt} className="mt-2 block text-sm font-semibold leading-6 text-white">{gatheringTime(config.nextGathering.startsAt, config.nextGathering.timeZone)}</time>
            <p className="mt-2 text-xs text-[var(--text-muted)]">Time shown for {config.nextGathering.timeZone.replace("_", " ")}.</p>
            {gatheringUrl && <a href={gatheringUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-lg bg-[#5865f2] px-3.5 py-2.5 text-sm font-bold text-white hover:bg-[#4752c4]">Open gathering in Discord ↗</a>}
          </> : <>
            <h2 className="mt-1 font-semibold">No gathering announced yet</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Prayer and fellowship dates are published through Discord Events when they are ready.</p>
            {serverUrl && <a href={serverUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-[#aeb7ff]">Check Discord events ↗</a>}
          </>}
        </section>
        <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold">New here?</h2>
          <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-secondary)]"><li><span className="font-bold text-[var(--accent-hover)]">1.</span> Sign in with Google.</li><li><span className="font-bold text-[var(--accent-hover)]">2.</span> Say hello in Fellowship Chat.</li><li><span className="font-bold text-[var(--accent-hover)]">3.</span> Use Discord only for voice rooms or events.</li></ol>
        </section>
        <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold">Care for the community</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Public chat and prayer channels are not confidential pastoral care. Share only what you are comfortable making public.</p>
          <Link href="/community-guidelines" className="mt-4 inline-block text-sm font-semibold text-[var(--accent-hover)]">Community guidelines</Link>
        </section>
      </aside>
    </div>

    <section aria-labelledby="voice-rooms-heading" className="mt-5 rounded-2xl border border-[#7e88ff]/20 bg-gradient-to-br from-[#5865f2]/[0.07] via-[var(--bg-secondary)] to-[var(--sky-glow)] p-5 shadow-[0_14px_35px_rgba(0,0,0,0.09)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aeb7ff]">Gather live</p>
          <h2 id="voice-rooms-heading" className="mt-1 text-lg font-bold">Discord voice rooms</h2>
          <p id="voice-rooms-description" className="mt-1 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">Discord handles joining, microphone permission, and participant controls.</p>
        </div>
        <span className="rounded-full border border-[#5865f2]/30 bg-[#5865f2]/10 px-3 py-1 text-xs font-semibold text-[#aeb7ff]">Free · Opens Discord</span>
      </div>
      {config.serverId && config.rooms.length > 0 ? <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {config.rooms.map((room) => <a key={room.id} href={`https://discord.com/channels/${config.serverId}/${room.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Join ${room.name} in Discord`} aria-describedby="voice-rooms-description" className="group flex min-h-24 items-center gap-4 rounded-xl border border-white/10 bg-black/15 p-4 transition hover:-translate-y-0.5 hover:border-[#5865f2]/60 hover:bg-[#5865f2]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aeb7ff]"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5865f2] text-white shadow-lg shadow-[#5865f2]/15"><VoiceIcon /></span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="font-bold text-white">{room.name}</span><span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">Voice</span></span><span className="mt-1 block text-sm leading-5 text-[var(--text-secondary)]">{room.description}</span></span><span aria-hidden="true" className="shrink-0 text-lg text-[var(--text-muted)] transition group-hover:translate-x-0.5 group-hover:text-white">↗</span></a>)}
      </div> : <p className="mt-4 rounded-xl border border-dashed border-white/15 p-4 text-sm text-[var(--text-muted)]">Voice-room links are coming soon. Check Discord for current gatherings.</p>}
    </section>

    <details className="group mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 marker:content-none">
        <span><span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#aeb7ff]">Optional</span><span className="mt-1 block text-lg font-bold">Discord topic channels</span><span className="mt-1 block text-sm leading-6 text-[var(--text-secondary)]">Prayer requests, talent feedback, and Bible discussion.</span></span>
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-lg text-[var(--text-muted)] transition group-open:rotate-180">⌄</span>
      </summary>
      <div className="border-t border-white/10">
        {config.serverId && config.channels.length > 0 ? <div className="grid gap-3 p-5 sm:grid-cols-3">
          {config.channels.map((channel) => <a key={channel.id} href={`https://discord.com/channels/${config.serverId}/${channel.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Open ${channel.name} in Discord`} className="rounded-xl border border-white/10 bg-black/15 p-4 transition hover:border-[#5865f2]/60 hover:bg-[#5865f2]/10"><span className="flex items-center gap-2"><span aria-hidden="true" className="text-lg font-bold text-[#aeb7ff]">#</span><span className="font-bold text-white">{channel.name}</span></span><span className="mt-2 block text-sm leading-6 text-[var(--text-secondary)]">{channel.description}</span><span className="mt-3 block text-xs font-semibold text-[#aeb7ff]">Open channel ↗</span></a>)}
        </div> : <div className="p-5"><p className="rounded-xl border border-dashed border-white/15 p-5 text-sm text-[var(--text-muted)]">Optional Discord topic channels are not configured.</p></div>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-xs leading-5 text-[var(--text-muted)]"><span>Discord membership and sign-in remain separate from your GospelArrow account.</span><span className="flex gap-4">{config.inviteUrl && <a href={config.inviteUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--text-secondary)] hover:text-white">Join the server ↗</a>}<Link href="/privacy" className="font-semibold text-[var(--text-secondary)] hover:text-white">Privacy</Link></span></div>
      </div>
    </details>
  </div>;
}
