# NikaBot

NikaBot is a Discord bot built around server activity, moderation, and everyday community tools. It uses discord.js and can run as a small Node.js service.

## Help and command usage

Use Nika help to browse commands. Use Nika help command to see usage, arguments, subcommands, and descriptions for one command. The slash equivalents are /help and /help command:<command>.

Prefix commands support quoted text and Discord member/channel mentions. Arguments follow the order shown by help. Commands that need an uploaded image or audio file should be run as slash commands.

## Command groups

### Server activity
- /serverpulse — server activity and engagement
- /memberinsights — activity recorded for a member
- /inactive — tracked members with no recent messages
- /growthreport — recorded joins and departures
- /serverhealth — bot channel access and permissions
- /activitymap — busiest UTC hours

### Moderation
- /modhistory — recent audit history for a member
- /appeal — submit and review moderation appeals
- /automod create and /automod test — create and test AutoMod rules
- /raidcheck — check recent join volume
- /lockdown — lock or unlock a channel/category
- /modstats — recent moderator audit activity

### Community tools
- /remind — add, list, or cancel reminders
- /digest — recent channel message digest with contributor, topic, and notable-message highlights
- /translate — translate supplied text
- /threadcreate — create a discussion thread
- /suggest — submit and review suggestions
- /eventplan — create and manage scheduled events
- /rolebackup — save and restore assignable roles

### Advanced tools
- /insights — compare recent server engagement and activity trends
- /cases create, list, view, close — keep a searchable staff moderation case register
- /automate create, list, delete — schedule recurring personal messages in a channel

### Developer and integrations
- /github watch — watch a repository for releases
- /youtube subscribe — follow channel uploads
- /twitch watch — announce stream starts
- /webhook create — create a channel webhook
- /json format — validate and format JSON
- /url inspect — inspect URL structure

### Accessibility and text tools
- /describe — describe an uploaded image
- /transcribe — transcribe an uploaded audio file
- /summarize — summarize recent channel messages
- /readaloud — turn text into an MP3
- /explain — explain an English term
- /detectlanguage — estimate the language of supplied text

## Prefix examples

    Nika help
    Nika help remind
    Nika serverpulse
    Nika memberinsights @member
    Nika inactive 30
    Nika remind add 45 "Check the event"
    Nika appeal submit "I would like this moderation action reviewed."
    Nika github watch add owner/repository
    Nika json format "{\"ok\": true}"

## Requirements

- Node.js 22
- A Discord application and bot token
- SQLite-compatible runtime for better-sqlite3

Enable Server Members Intent and Message Content Intent in the Discord Developer Portal. The bot also needs access to the channels it should monitor. Invite it with only the permissions required by the commands you plan to use.

## Run locally

1. Run npm install.
2. Copy .env.example to .env and configure at least BOT_TOKEN and CLIENT_ID.
3. Run npm run deploy to register slash commands.
4. Run npm start.

Set GUILD_ID to a test server for faster command updates. Leave it empty to register commands globally.

## Configuration

| Variable | Purpose |
| --- | --- |
| BOT_TOKEN | Discord bot token |
| CLIENT_ID | Discord application ID |
| GUILD_ID | Optional test server ID |
| PREFIX | Text-command prefix; defaults to Nika |
| DATABASE_PATH | SQLite file path; defaults to ./data/nikabot.sqlite |
| APPEAL_CHANNEL_ID | Optional private appeal notification channel |
| SUGGESTION_CHANNEL_ID | Suggestion review channel |
| LIBRETRANSLATE_URL | LibreTranslate-compatible endpoint |
| LIBRETRANSLATE_API_KEY | Optional translation API key |
| AI_API_KEY | API key for compatible image, audio, and text services |
| AI_API_BASE_URL | API base URL |
| AI_CHAT_MODEL | Chat model for text features |
| AI_VISION_MODEL | Optional image description model |
| AI_TRANSCRIPTION_MODEL | Speech-to-text model |
| AI_TTS_MODEL | Text-to-speech model |
| AI_TTS_VOICE | Voice for generated speech |
| TWITCH_CLIENT_ID | Twitch application client ID |
| TWITCH_CLIENT_SECRET | Twitch application secret |

GitHub release checks and YouTube upload feeds do not need API credentials. Twitch notifications need a Twitch application. Integration checks run every five minutes while the bot is online.

Image description, transcription, translation, and read-aloud may depend on external providers. Those services may have usage limits or costs. The dictionary lookup and language guesser work without an API key; summarize has a local highlights mode.

## Permissions

- View Audit Log — modhistory and modstats
- Manage Server — creating AutoMod rules
- Manage Channels — lockdown
- Manage Roles — rolebackup
- Manage Events — eventplan
- Manage Webhooks — webhook create
- Kick Members — raidcheck
- View Channel and Read Message History — commands that inspect channel messages

## Hosting on Render

The service exposes a GET /health endpoint. Render's free web services can spin down when idle, so the bot may take time to wake and is not guaranteed to stay connected around the clock.

The SQLite database is stored on the service filesystem by default. Render free instances use ephemeral storage, so reminders, appeals, moderation cases, automations, role backups, and lockdown snapshots may be lost after a restart or redeploy. Do not rely on those records without durable storage. Recurring automations send at most one catch-up post after the service wakes, then move to the next future interval.
