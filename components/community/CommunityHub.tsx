import Link from "next/link";
import { GatherTogether } from "@/components/community/GatherTogether";
import { CommunityChat } from "@/components/community/CommunityChat";
import type { CommunityConfig } from "@/lib/discord/community";
import type { ReadingDiscussion } from "@/lib/learn/discussion";
import type { Starter } from "@/lib/community/conversation";

function VoiceIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></svg>;
}

function gatheringTime(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone }).format(new Date(value));
}

function DiscordPanel({ config }: { config: CommunityConfig }) {
  const { serverId, inviteUrl, nextGathering, rooms, channels } = config;
  const serverUrl = serverId ? `https://discord.com/channels/${serverId}` : null;
  if (!serverUrl && !inviteUrl) return null;

  return (
    <details className="group mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-xs font-semibold text-[var(--text-muted)]">Optional</span>
          <span className="mt-1 block font-bold">GospelArrow on Discord</span>
        </span>
        <span aria-hidden="true" className="text-lg text-[var(--text-muted)] transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="space-y-6 border-t border-white/10 p-5">
        <p className="max-w-xl text-sm leading-7 text-[var(--text-secondary)]">
          Discord opens in a new tab and uses its own sign-in. You can use Fellowship Chat here with your GospelArrow account.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          {inviteUrl && <a href={inviteUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-4 py-3 hover:border-white/30">Join the Discord server ↗</a>}
          {serverUrl && <a href={serverUrl} target="_blank" rel="noopener noreferrer" className="py-3 text-[var(--accent-hover)] hover:underline">Open Discord as a server member ↗</a>}
          <Link href="/privacy" className="py-3 text-[var(--text-secondary)] hover:text-white">Privacy</Link>
        </div>

        {serverUrl && nextGathering && (
          <section aria-labelledby="next-gathering-heading">
            <h2 id="next-gathering-heading" className="font-bold">Next gathering</h2>
            <h3 className="mt-2 text-sm font-semibold">{nextGathering.title}</h3>
            <time dateTime={nextGathering.startsAt} className="mt-1 block text-sm leading-6 text-[var(--text-secondary)]">
              {gatheringTime(nextGathering.startsAt, nextGathering.timeZone)}
            </time>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Time shown for {nextGathering.timeZone.replaceAll("_", " ")}.</p>
            <a href={`${serverUrl}/${nextGathering.roomId}`} target="_blank" rel="noopener noreferrer" className="inline-block py-3 text-sm font-semibold text-[var(--accent-hover)] hover:text-white">
              Open gathering room in Discord ↗
            </a>
          </section>
        )}

        {serverUrl && rooms.length > 0 && (
          <section aria-labelledby="voice-rooms-heading">
            <h2 id="voice-rooms-heading" className="font-bold">Voice rooms</h2>
            <p id="voice-rooms-description" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">Discord handles joining, microphone permissions and participant controls.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {rooms.map(room => (
                <a key={room.id} href={`${serverUrl}/${room.id}`} target="_blank" rel="noopener noreferrer" aria-describedby="voice-rooms-description" className="flex items-start gap-3 rounded-xl border border-white/10 p-4 transition hover:border-white/25">
                  <span className="mt-1 text-[var(--text-secondary)]"><VoiceIcon /></span>
                  <span>
                    <span className="block text-sm font-semibold">{room.name}</span>
                    <span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">{room.description}</span>
                    <span className="mt-2 block text-xs font-semibold text-[var(--accent-hover)]">Open voice room ↗</span>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        {serverUrl && channels.length > 0 && (
          <section aria-labelledby="topic-channels-heading">
            <h2 id="topic-channels-heading" className="font-bold">Topic channels</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {channels.map(channel => (
                <a key={channel.id} href={`${serverUrl}/${channel.id}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/10 p-4 transition hover:border-white/25">
                  <span className="block text-sm font-semibold"># {channel.name}</span>
                  <span className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">{channel.description}</span>
                  <span className="mt-2 block text-xs font-semibold text-[var(--accent-hover)]">Open channel ↗</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </details>
  );
}

export function CommunityHub({ config, discussion, initialStarter }: {
  config: CommunityConfig; discussion: ReadingDiscussion; initialStarter: Starter;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="mb-4">
        <h1 className="ga-display text-3xl text-[var(--cream)] sm:text-4xl">A place to belong</h1>
        <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Bring your questions about faith. You’re welcome to start by listening.</p>
      </header>
      <nav className="mb-3 flex flex-wrap items-center gap-x-6 text-sm font-bold" aria-label="Take part this week">
        <Link href="/learn/week" prefetch={false} className="inline-flex min-h-11 items-center text-[var(--accent-hover)] hover:underline">This week’s Bible guide →</Link>
        <Link href="/community/encourage" prefetch={false} className="inline-flex min-h-11 items-center text-[var(--teal)] hover:underline">Encourage someone →</Link>
      </nav>
      <GatherTogether compact />
      <CommunityChat discussion={discussion} initialStarter={initialStarter} />
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3 text-xs leading-6 text-[var(--text-muted)]">
        <p className="max-w-2xl">Other members can read your messages. Keep personal details and confidential prayer requests private.</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/community-guidelines" className="font-semibold hover:text-white">Community guidelines</Link>
          <Link href="/faq#fellowship-chat" className="font-semibold hover:text-white">Chat help</Link>
        </div>
      </div>
      <section aria-labelledby="community-encouragement" className="mt-6 border-t border-white/10 pt-5">
        <h2 id="community-encouragement" className="text-lg font-bold">Encourage someone this week</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Read a testimony or explore a creative gift. If something stays with you, tell the person what it meant to you.
        </p>
        <div className="mt-1 flex flex-wrap gap-x-6 text-sm font-semibold text-[var(--teal)]">
          <Link href="/testimonies" className="inline-flex min-h-11 items-center gap-1 hover:underline">Read testimonies <span aria-hidden="true">→</span></Link>
          <Link href="/talents" className="inline-flex min-h-11 items-center gap-1 hover:underline">Explore talents <span aria-hidden="true">→</span></Link>
          <Link href="/learn?section=challenges" className="inline-flex min-h-11 items-center gap-1 hover:underline">Try a Bible challenge <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <DiscordPanel config={config} />
    </div>
  );
}
