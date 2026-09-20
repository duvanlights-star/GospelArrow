# GospelArrow Discord community setup

GospelArrow uses a hybrid community model. The website owns Fellowship Chat,
which uses the same Google/Supabase sign-in as the rest of GospelArrow. Discord
is the optional live companion for voice rooms, scheduled events, and specialist
topic channels. Messages are not copied between the two systems.

## Website Fellowship Chat

Apply `supabase/community-chat.sql` after the existing safety, reporting, and
audit migrations. It creates the message and report tables, row-level security,
rate limiting, Realtime publication, and moderation audit triggers.

The website chat intentionally starts with one room and no presence indicator:

- only authenticated, active members can post;
- messages are limited to 500 characters;
- members can report messages and delete their own messages;
- moderators can hide, restore, or dismiss reported content; and
- a five-second delay and twelve-message-per-minute limit reduce spam.

Do not use public Fellowship Chat for confidential prayer or pastoral care.

## Recommended server structure

```text
START HERE
├─ rules
├─ introductions
└─ announcements

COMMUNITY
├─ bible-discussion
└─ talent-feedback

CARE
└─ prayer-requests

LIVE
├─ Prayer Room
├─ Fellowship Room
└─ Community Stage

STAFF
└─ moderator-room
```

Use a Discord Forum Channel for `talent-feedback` when organized, long-running
feedback posts are more useful than a fast chat stream. Keep the number of
channels small until member activity shows that another space is needed.
Fellowship Chat on GospelArrow is the primary everyday conversation, so a
second Discord `fellowship` text channel is intentionally not advertised on the
website.

## Website configuration

Enable Discord Developer Mode, then copy each server or channel ID. Configure
only public channels that should be advertised on the website:

```dotenv
NEXT_PUBLIC_DISCORD_SERVER_INVITE_URL=https://discord.gg/your-invite-code
NEXT_PUBLIC_DISCORD_SERVER_ID=
NEXT_PUBLIC_DISCORD_PRAYER_CHANNEL_ID=
NEXT_PUBLIC_DISCORD_TALENT_CHANNEL_ID=
NEXT_PUBLIC_DISCORD_BIBLE_CHANNEL_ID=
NEXT_PUBLIC_DISCORD_VOICE_PRAYER_CHANNEL_ID=
NEXT_PUBLIC_DISCORD_VOICE_FELLOWSHIP_CHANNEL_ID=
NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_TITLE=Evening prayer
NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_AT=2026-10-01T19:00:00+01:00
NEXT_PUBLIC_COMMUNITY_NEXT_GATHERING_ROOM_ID=
NEXT_PUBLIC_COMMUNITY_TIME_ZONE=Europe/London
```

Voice-room links open Discord; they are not embedded calls. Discord membership
and sign-in remain separate because Discord does not provide a supported way to
reuse the website's Google session for calls. GospelArrow does not require
members to link their Discord identity.

## Events

Create Discord Scheduled Events for recurring prayer meetings, fellowship
gatherings, Bible discussions, and Stage events. Attach each event to its real
voice or Stage channel. Members can mark themselves Interested in Discord to
receive the platform's reminder.

When the next date is confirmed, set the four `NEXT_PUBLIC_COMMUNITY_*`
variables above and redeploy the website. The Community page then shows the
real title, local date and time, and a direct room link. Remove the title or
timestamp after the gathering until the next event is announced; the page will
show an honest “No gathering announced yet” state.

The Community Forum directs members to the server's Events area. Do not display
invented event times on the website. If the site later needs a live event list,
add a server-side Discord bot integration with a narrowly scoped token; never
expose a bot token through a `NEXT_PUBLIC_` environment variable.

## Safety and moderation

- Label `prayer-requests` as public and not confidential pastoral care.
- Provide a separate private contact process for sensitive pastoral requests.
- Keep staff channels invisible to ordinary members.
- Use least-privilege moderator roles, Discord AutoMod, slowmode where helpful,
  and Discord's own report/ban tools.
- Website restrictions and Discord moderation remain separate systems.
- Website Fellowship Chat reports are reviewed in the GospelArrow admin area.
- Review every new bot and channel permission before granting access.
- Never grant Administrator merely to troubleshoot an integration.

## Launch checklist

1. Test the invite with a new ordinary member account.
2. Sign in with Google and confirm Fellowship Chat can send, receive, report,
   delete, hide, and restore test messages.
3. Confirm each optional Discord channel card reaches the intended public channel.
4. Confirm Prayer Room and Fellowship Room links reach the intended voice room.
5. Confirm ordinary members cannot see `STAFF` or other private channels.
6. Confirm the public prayer warning is visible in Discord and on GospelArrow.
7. Schedule one labelled test event, RSVP as a member, and verify its reminder.
8. Test website chat, voice rooms, and events on desktop and mobile.
9. Remove all temporary test content after verification.
