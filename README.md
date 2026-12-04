# NikaBot

## Server intelligence
- /serverpulse
- /memberinsights member:
- /inactive days:
- /growthreport days:
- /serverhealth
- /activitymap

## Smart and accessibility features
- /describe image: — image description (requires a vision-capable AI API).
- /transcribe audio: — speech transcription (requires an audio transcription API).
- /summarize — channel summary; has a local extractive fallback without AI.
- /readaloud text: — generate an MP3 from text (requires a compatible text-to-speech API).
- /explain term: — English dictionary definition, with optional AI fallback.
- /detectlanguage text: — heuristic language identification.

AI-powered features use an OpenAI-compatible API configured with AI_API_KEY and optional AI_API_BASE_URL/model variables. API usage may incur charges; Render hosting being free does not make third-party AI APIs free. The /summarize local fallback and /detectlanguage do not require an API key.

## Community utilities
- /remind add|list|cancel
- /digest
- /translate
- /threadcreate
- /suggest submit|list|review
- /eventplan create|list|cancel
- /rolebackup save|restore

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

Permissions: View Audit Log for modhistory/modstats; Moderate Members for appeal review; Manage Server for AutoMod; Kick Members for raidcheck; Manage Channels for lockdown. Configure APPEAL_CHANNEL_ID as a private staff channel if you want appeal submissions forwarded for review. Set SUGGESTION_CHANNEL_ID to a channel for suggestion posts. Set LIBRETRANSLATE_URL (and optional LIBRETRANSLATE_API_KEY) to enable translation; translation is unavailable until configured.

## Render free plan note
The app exposes GET /health so an external uptime monitor can send inbound requests and reduce idle spin-downs. Render free web services spin down after 15 minutes without inbound traffic, and wake-up takes about a minute. A monitor ping is not an uptime guarantee; Render may restart the service and free instances have a 750-hour monthly allowance. See https://render.com/docs/free.

Render free filesystems are ephemeral: SQLite data can be lost on spin-down, restart or redeploy. This affects saved appeals and lockdown restore snapshots. Do not rely on those records for production moderation until a durable database is configured. Render's free Postgres also expires after 30 days, so it is not a permanent solution.
