# NikaBot

## Server intelligence
- /serverpulse
- /memberinsights member:
- /inactive days:
- /growthreport days:
- /serverhealth
- /activitymap

## Advanced moderation
- /modhistory member: — recent Discord audit-log entries for a member.
- /appeal submit message: — submit an appeal.
- /appeal list and /appeal decide id: decision: — staff appeal queue.
- /automod create name: keywords: alert_channel: — create a Discord keyword AutoMod rule.
- /automod test text: — simulate text against configured keyword filters.
- /raidcheck minutes: — inspect recorded joins for unusual volume.
- /lockdown action: target: — lock or unlock a text channel/category.
- /modstats days: — summarize recent audit-log activity by executor.

## Setup
Requires Node.js 22. Configure BOT_TOKEN, CLIENT_ID, optional GUILD_ID, PREFIX=Nika, DATABASE_PATH and optional APPEAL_CHANNEL_ID in the host environment. Enable Server Members Intent and Message Content Intent in the Discord Developer Portal. Run npm install, npm run deploy, then npm start.

Permissions: View Audit Log for modhistory/modstats; Moderate Members for appeal review; Manage Server for AutoMod; Kick Members for raidcheck; Manage Channels for lockdown. Configure APPEAL_CHANNEL_ID as a private staff channel if you want appeal submissions forwarded for review.

## Render free plan note
Render free services use ephemeral local storage, so SQLite data can be lost after restart or redeploy. Free web services may also sleep when idle and are not a guaranteed always-on host for Discord gateway bots. Do not rely on local SQLite for permanent appeal records or lockdown recovery on this plan.
