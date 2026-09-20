# Discord setup progress — 20 September 2026

> Current direction: the website now uses a Discord-first community hub with
> direct channel, voice-room, and Events links. The WidgetBot embed described
> below is retained as historical setup evidence but is no longer loaded by the
> Community Forum.

Server: GospelArrow (`1549549954647990361`). No passwords, tokens, paid plans,
SQL changes, existing-channel deletions, or changes to the owner's role were used.

## Completed in Discord

- WidgetBot was already installed. Its Administrator permission is off.
- Ran `/guestmode` after checking its prior state. WidgetBot confirmed:
  **Guest mode has been disabled!**
- Created the following public channels. Prayer requests are explicitly labelled
  public, not confidential pastoral support.

| Channel | ID | Initial website access |
| --- | --- | --- |
| fellowship | 1551176524374478849 | Staged as the only embedded text channel |
| prayer-requests | 1551177374295400488 | Discord only |
| talent-feedback | 1551177444449452062 | Discord only |
| bible-discussion | 1551177511344541817 | Discord only |
| Prayer Room (voice) | 1551177578428235857 | Link to Discord |
| Fellowship Room (voice) | 1551177625056055306 | Link to Discord |

- Added a WidgetBot **member-specific View Channels deny** to the existing
  Text channels and Voice channels categories. Fellowship is outside them.
  Category synchronization was checked for general, errorchannel, prayer-requests,
  and Prayer Room; explicit bot denial was verified for general and Prayer Room.
  Other newly created channels inherit their category permissions.
- Existing general, errorchannel, and General voice were preserved.
- Added Fellowship's public website-relay disclosure and five-second Discord
  slowmode. This is not proof of WidgetBot-side rate limiting.

## Website configuration

The local environment has Fellowship and both voice-room IDs, with
`DISCORD_WIDGETBOT_ENABLED=true` for a controlled local test with a second
account on the owner's device. This is not public-launch approval: anonymous
access, member messaging, deletion, and moderation checks below remain pending.
No credentials were changed. Other text channel IDs are deliberately not
configured as embed tabs yet. Set the flag back to `false` if any access check fails.

## Still required before public launch

### Follow-up verification

- Confirmed existing WidgetBot-relayed messages in Fellowship and a third
  server member. This is evidence of earlier delivery, not a fresh two-way test.
- Rechecked Text channels: WidgetBot's member-specific View Channels permission
  is explicitly denied. A regular member's embed visibility still needs testing.
- Confirmed the website's Prayer Room and Fellowship Room link IDs match the
  actual Discord voice rooms. No call was joined and audio was not tested.
- Confirmed the owner's message menu offers Delete Message and
  Apps → WidgetBot → Ban / Unban / User. No bans or deletions were performed.
- The embedded frame was blank in the agent-controlled browser during this
  check, preventing a fresh message/deletion round trip. No additional test
  messages were posted while the receiving side could not be observed.
- Live message sync, deletion sync, member-only visibility, voice audio, and
  a consenting tester's ban/unban round trip remain **unverified**. Do not treat
  the presence of controls or an iframe as passing those checks.

### Remaining test steps

Temporary test **GA-SYNC-01** was posted by the owner in Fellowship at 12:58
on 20 September 2026. Discord delivery was verified, and the user confirmed
seeing it inside the website during the live-sync check. The agent then deleted
only GA-SYNC-01 and verified its removal in Discord. Website deletion syncing
is awaiting the user's observation. The member's earlier messages were preserved.

1. Invite a trusted tester as an ordinary Discord member, not an administrator.
2. In a controlled local test, verify the signed-out embed cannot send and only
   Fellowship is visible. Confirm other channel IDs cannot expose their messages.
3. The owner/tester must handle any Discord login or authorization inside
   WidgetBot themselves. A Google/Supabase login does not authenticate the widget.
4. Verify messages and deletion in both directions using labelled test messages.
   Test WidgetBot bans and spam controls, including a non-admin account. Do not
   assume native Discord slowmode or AutoMod covers webhook-relayed messages.
5. Only enable the public embed after those checks pass. Localhost is not
   accessible to a remote tester; use a controlled test deployment for them, or
   let a trusted tester use this machine with their own account.
6. Review private staff/pastoral channels and moderator roles before adding
   them. No private pastoral channel or additional moderator role was created.
   New categories/channels require another bot-access review: these overrides
   do not automatically protect future channels outside the restricted categories.

The bot can no longer read the old errorchannel or post ordinary channel
messages there. If bot diagnostic delivery is needed, review a separate safe
logging setup rather than granting it broad access again.

Voice calls remain in Discord. Site suspensions, Discord moderation, and
WidgetBot bans remain separate systems; no shared-ban automation was added.

See [setup and testing guide](discord-community-setup.md) for official moderation
documentation and the remaining launch checks.
