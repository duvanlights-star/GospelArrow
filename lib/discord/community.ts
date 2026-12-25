export type CommunityChannel = { id: string; name: string; description: string };
export type CommunityGathering = { title: string; startsAt: string; roomId: string; timeZone: string };
export type CommunityConfig = { serverId: string | null; inviteUrl: string | null; channels: CommunityChannel[]; rooms: CommunityChannel[]; nextGathering: CommunityGathering | null };

export function discordId(value: string | undefined): string | null {
  const id = value?.trim() ?? "";
  return /^[1-9]\d{16,19}$/.test(id) ? id : null;
}

export function discordInvite(value: string | undefined): string | null {
  try {
    const url = new URL(value?.trim() ?? "");
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (/\/your-invite-code\/?$/i.test(url.pathname)) return null;
    const valid = (url.hostname === "discord.gg" && /^\/[A-Za-z0-9-]+\/?$/.test(url.pathname))
      || (url.hostname === "discord.com" && /^\/invite\/[A-Za-z0-9-]+\/?$/.test(url.pathname));
    return valid ? `${url.origin}${url.pathname}` : null;
  } catch { return null; }
}

export function communityConfig(env: Record<string, string | undefined>): CommunityConfig {
  const serverId = discordId(env.NEXT_PUBLIC_DISCORD_SERVER_ID);
  function entries(definitions: [string, string, string][]) {
    if (!serverId) return [];
    const seen = new Set<string>();
    return definitions.flatMap(([key, name, description]) => {
      const id = discordId(env[key]);
      if (!id || seen.has(id)) return [];
      seen.add(id);
      return [{ id, name, description }];
    });
  }
  const roomId = discordId(env.NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_ROOM_ID);
  const gatheringTitle = env.NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_TITLE?.trim().slice(0, 80) ?? "";
  const gatheringDate = new Date(env.NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_AT?.trim() ?? "");
  let timeZone = env.NEXT_PUBLIC_COMMUNITY_TIME_ZONE?.trim() || "Europe/London";
  try { new Intl.DateTimeFormat("en-GB", { timeZone }).format(gatheringDate); } catch { timeZone = "Europe/London"; }
  return {
    serverId, inviteUrl: discordInvite(env.NEXT_PUBLIC_DISCORD_SERVER_INVITE_URL),
    channels: entries([
      ["NEXT_PUBLIC_DISCORD_PRAYER_CHANNEL_ID", "Prayer requests", "Share a prayer request and encourage one another."],
      ["NEXT_PUBLIC_DISCORD_TALENT_CHANNEL_ID", "Talent feedback", "Share your progress and offer thoughtful feedback."],
      ["NEXT_PUBLIC_DISCORD_BIBLE_CHANNEL_ID", "Bible discussion", "Ask questions and explore Scripture together."],
    ]),
    rooms: entries([
      ["NEXT_PUBLIC_DISCORD_VOICE_PRAYER_CHANNEL_ID", "Prayer Room", "Pray together in a focused community voice space."],
      ["NEXT_PUBLIC_DISCORD_VOICE_FELLOWSHIP_CHANNEL_ID", "Fellowship Room", "Drop in for live conversation, encouragement, and fellowship."],
    ]),
    nextGathering: serverId && roomId && gatheringTitle && gatheringDate.getTime() > Date.now() ? {
      title: gatheringTitle,
      startsAt: gatheringDate.toISOString(),
      roomId,
      timeZone,
    } : null,
  };
}
