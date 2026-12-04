# NikaBot

NikaBot is a Discord bot built around server activity, moderation, and everyday community tools. It uses discord.js and can run as a small Node.js service.

## Commands

### Server activity
| Command | What it does |
| --- | --- |
| `/serverpulse` | Shows recent messages, active members, joins, and departures. |
| `/memberinsights` | Looks up activity recorded for a member. |
| `/inactive` | Lists members who have not sent a message during the selected period. |
| `/growthreport` | Summarises recorded joins and departures. |
| `/serverhealth` | Checks the bot's channel access and basic permissions. |
| `/activitymap` | Shows which UTC hours have the most recorded messages. |

### Moderation
| Command | What it does |
| --- | --- |
| `/modhistory` | Checks recent audit-log entries for a member. |
| `/appeal` | Accepts appeals and lets staff review them. |
| `/automod create` | Creates a Discord keyword AutoMod rule. |
| `/automod test` | Tests text against the bot's configured keyword filters. |
| `/raidcheck` | Checks recent joins for an unusual spike. |
| `/lockdown` | Locks or unlocks a text channel or category. |
| `/modstats` | Summarises recent moderation actions by staff member. |

### Community tools
| Command | What it does |
| --- | --- |
| `/remind` | Adds, lists, or cancels reminders. |
| `/digest` | Pulls together recent messages from a channel. |
| `/translate` | Translates supplied text through a configured LibreTranslate service. |
| `/threadcreate` | Starts a discussion thread. |
| `/suggest` | Submits suggestions and lets staff review them. |
| `/eventplan` | Creates, lists, and cancels scheduled events. |
| `/rolebackup` | Saves and restores a member's assignable roles. |

### Developer and integrations
| Command | What it does |
| --- | --- |
| `/github watch` | Watches a repository for new releases. |
| `/youtube subscribe` | Posts new uploads from a YouTube channel. |
| `/twitch watch` | Announces when a Twitch channel goes live. |
| `/webhook create` | Creates a webhook for a text channel. |
| `/json format` | Validates and formats JSON. |
| `/url inspect` | Inspects URL structure without visiting the address. |

### Accessibility and text tools
| Command | What it does |
| --- | --- |
| `/describe` | Describes an uploaded image. |
| `/transcribe` | Transcribes an uploaded audio file. |
| `/summarize` | Summarises recent channel messages, with a local highlights fallback. |
| `/readaloud` | Turns text or recent channel messages into an MP3. |
| `/explain` | Looks up an English word or term. |
| `/detectlanguage` | Makes a best-effort guess at the language of supplied text. |

## Requirements

- Node.js 22
- A Discord application and bot token
- A SQLite-compatible runtime for `better-sqlite3`

Invite the bot with the permissions required by the commands you plan to use. Enable **Server Members Intent** and **Message Content Intent** in the Discord Developer Portal. The bot also needs access to the channels it should monitor.

## Run locally

1. Clone the repository and install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in at least `BOT_TOKEN` and `CLIENT_ID`.

3. Register the slash commands:

   ```sh
   npm run deploy
   ```

4. Start the bot:

   ```sh
   npm start
   ```

For faster command updates while developing, set `GUILD_ID` to a test server ID. Leave it empty to register commands globally.

## Configuration

| Variable | Purpose |
| --- | --- |
| `BOT_TOKEN` | Discord bot token. |
| `CLIENT_ID` | Discord application ID. |
| `GUILD_ID` | Optional test server for guild-scoped command registration. |
| `PREFIX` | Prefix for the text-command handler. Defaults to `Nika`. |
| `DATABASE_PATH` | SQLite file path. Defaults to `./data/nikabot.sqlite`. |
| `APPEAL_CHANNEL_ID` | Optional private channel for appeal notifications. |
| `SUGGESTION_CHANNEL_ID` | Channel used for suggestion posts. |
| `LIBRETRANSLATE_URL` | LibreTranslate instance URL. Required for translation. |
| `LIBRETRANSLATE_API_KEY` | Optional key for the selected translation instance. |
| `AI_API_KEY` | API key for compatible image, audio, and text services. |
| `AI_API_BASE_URL` | API base URL. Defaults to the OpenAI API. |
| `AI_CHAT_MODEL` | Chat model used by text features. |
| `AI_VISION_MODEL` | Optional model for image descriptions. |
| `AI_TRANSCRIPTION_MODEL` | Speech-to-text model. Defaults to `whisper-1`. |
| `AI_TTS_MODEL` | Text-to-speech model. Defaults to `tts-1`. |
| `AI_TTS_VOICE` | Voice used for generated speech. Defaults to `alloy`. |
| `TWITCH_CLIENT_ID` | Twitch application client ID for live notifications. |
| `TWITCH_CLIENT_SECRET` | Twitch application secret for live notifications. |

GitHub release checks and YouTube upload feeds do not need API credentials. Twitch live notifications need a Twitch application from the Twitch Developer Console. Integration checks run every five minutes while the bot is online.

The image description, transcription, and read-aloud commands need a provider that supports the relevant endpoint. Those services may charge for usage. The dictionary lookup and language guesser work without an API key; `/summarize` also has a local highlights mode.

## Permissions

Some commands need additional server permissions:

- **View Audit Log** — `/modhistory` and `/modstats`
- **Manage Server** — creating AutoMod rules
- **Manage Channels** — `/lockdown`
- **Manage Roles** — `/rolebackup`
- **Manage Events** — creating and cancelling scheduled events
- **Manage Webhooks** — `/webhook create`
- **Kick Members** — `/raidcheck`
- **View Channel** and **Read Message History** — commands that inspect channel messages

Give the bot only the permissions it needs. Staff-only actions should be used in channels with appropriate access controls.

## Hosting on Render

The service exposes a `GET /health` endpoint for health checks. Render's free web services can spin down when idle, so the bot may take time to wake and is not guaranteed to stay connected around the clock.

The SQLite database is stored on the service filesystem by default. Render free instances use ephemeral storage, which means data can be lost after a restart or redeploy. This matters for reminders, appeals, role backups, and lockdown snapshots. Use durable external storage before relying on those records in a live server. A health-check ping does not make ephemeral data persistent.
