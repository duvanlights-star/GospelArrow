import Link from "next/link";
import { CommunityChat } from "@/components/community/CommunityChat";
import type { CommunityConfig } from "@/lib/discord/community";

function VoiceIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></svg>;
}

function gatheringTime(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone }).format(new Date(value));
}

export function CommunityHub({ config }: { config: CommunityConfig }) {
  const serverUrl = config.serverId ? `https://discord.com/channels/${config.serverId}` : config.inviteUrl;
  const gatheringUrl = config.serverId && config.nextGathering?.roomId
    ? `https://discord.com/channels/${config.serverId}/${config.nextGathering.roomId}`
    : serverUrl;

  return <div className="mx-auto w-full max-w-5xl">
    <header className="mb-5"><h1 className="text-2xl font-bold tracking-tight">A place to belong</h1><p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Prayer, conversation, and encouragement. Sign in with Google to join Fellowship Chat.</p></header>
    <CommunityChat />
    <div className="mt-4 flex flex-wrap items-start justify-between gap-3 text-xs leading-6 text-[var(--text-muted)]"><p className="max-w-2xl">Public chat is not confidential pastoral care. Share only what you are comfortable making public.</p><div className="flex flex-wrap gap-4"><Link href="/community-guidelines" className="font-semibold hover:text-white">Community guidelines</Link><Link href="/faq#fellowship-chat" className="font-semibold hover:text-white">Chat help</Link></div></div>

    <details className="group mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
        <span><span className="block text-xs font-semibold text-[var(--text-muted)]">Optional</span><span className="mt-1 block font-bold">Discord voice, events &amp; channels</span><span className="mt-1 block text-sm leading-6 text-[var(--text-secondary)]">Open when you would like to gather live.</span></span>
        <span aria-hidden="true" className="text-lg text-[var(--text-muted)] transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="space-y-6 border-t border-white/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4"><p className="max-w-xl text-sm leading-7 text-[var(--text-secondary)]">Discord opens separately and uses its own sign-in and server membership. It is not needed for Fellowship Chat.</p>{serverUrl && <a href={serverUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 hover:text-white">Open Discord ↗</a>}</div>
        <section aria-labelledby="next-gathering-heading"><h2 id="next-gathering-heading" className="font-bold">Next gathering</h2>{config.nextGathering ? <><h3 className="mt-2 text-sm font-semibold">{config.nextGathering.title}</h3><time dateTime={config.nextGathering.startsAt} className="mt-1 block text-sm leading-6 text-[var(--text-secondary)]">{gatheringTime(config.nextGathering.startsAt, config.nextGathering.timeZone)}</time><p className="mt-1 text-xs text-[var(--text-muted)]">Time shown for {config.nextGathering.timeZone.replace("_", " ")}.</p>{gatheringUrl && <a href={gatheringUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-[var(--accent-hover)]">Open gathering in Discord ↗</a>}</> : <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">No gathering announced yet. Check Discord Events for prayer and fellowship dates.</p>}</section>
        <section aria-labelledby="voice-rooms-heading"><h2 id="voice-rooms-heading" className="font-bold">Voice rooms</h2><p id="voice-rooms-description" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">Discord handles joining, microphone permissions, and participant controls.</p>{config.serverId && config.rooms.length > 0 ? <div className="mt-3 grid gap-3 sm:grid-cols-2">{config.rooms.map((room) => <a key={room.id} href={`https://discord.com/channels/${config.serverId}/${room.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Join ${room.name} in Discord`} aria-describedby="voice-rooms-description" className="flex items-start gap-3 rounded-xl border border-white/10 p-4 transition hover:border-white/25"><span className="mt-1 text-[var(--text-secondary)]"><VoiceIcon /></span><span><span className="block text-sm font-semibold">{room.name}</span><span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">{room.description}</span><span className="mt-2 block text-xs font-semibold text-[var(--accent-hover)]">Open voice room ↗</span></span></a>)}</div> : <p className="mt-3 text-sm text-[var(--text-muted)]">Voice-room links are not configured. Check Discord for current gatherings.</p>}</section>
        <section aria-labelledby="topic-channels-heading"><h2 id="topic-channels-heading" className="font-bold">Topic channels</h2>{config.serverId && config.channels.length > 0 ? <div className="mt-3 grid gap-3 sm:grid-cols-3">{config.channels.map((channel) => <a key={channel.id} href={`https://discord.com/channels/${config.serverId}/${channel.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Open ${channel.name} in Discord`} className="rounded-xl border border-white/10 p-4 transition hover:border-white/25"><span className="block text-sm font-semibold"># {channel.name}</span><span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">{channel.description}</span><span className="mt-2 block text-xs font-semibold text-[var(--accent-hover)]">Open channel ↗</span></a>)}</div> : <p className="mt-2 text-sm text-[var(--text-muted)]">Optional Discord topic channels are not configured.</p>}</section>
        <div className="flex flex-wrap gap-4 border-t border-white/10 pt-4 text-xs font-semibold text-[var(--text-secondary)]">{config.inviteUrl && <a href={config.inviteUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">Join the Discord server ↗</a>}<Link href="/privacy" className="hover:text-white">Privacy</Link></div>
      </div>
    </details>
  </div>;
}
