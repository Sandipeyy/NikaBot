# NikaBot

A Discord bot with leveling, moderation, music, economy, games, tickets, giveaways and welcome cards, plus a website with a dashboard, a public status page, command analytics and a changelog.

Website: https://nika.is-a.bot

Made by Sandip Gurung.

## What it does

- **Economy and games:** daily rewards, work, shop, slots, blackjack, crash, coinflip, an animal zoo and a lottery (virtual coins only).
- **Leveling:** XP for chatting, rank cards, level-up banners and leaderboards.
- **Moderation:** warn, timeout, kick, ban, purge, lock, slowmode, cases with a mod-log and auto-moderation for invites, links and words.
- **Music (ALPHA):** SoundCloud, Audius, Internet Archive, Jamendo, direct links and Spotify track links, with a queue and Now Playing buttons. Use `/music status` to see its development stage.
- **Safety tools:** a honeypot trap channel, a verification button or question, server logs, a mod-log and anonymous confessions with optional review.
- **Server tools:** welcome/goodbye image cards, autorole, tickets, polls, giveaways and temporary voice channels.
- **Extras:** weather, dictionary, wiki, translate, GitHub lookups, anime GIF reactions.

Every slash command except `/confess` and `/confession` also works as a text command with the prefix (`Nika` by default; prefix matching is case-insensitive).

## Website

| Page | What it is |
| --- | --- |
| `/` | Overview with a live 30-day uptime strip |
| `/status` | Live health of the Discord connection, Discord API, database, website and music player, plus shard list, latency, 30-day uptime bars, incident history and planned maintenance |
| `/analytics` | Most-used commands, daily trend, rising and falling commands, usage by category (7, 30 or 90 days) |
| `/changelog` | Bot and website updates |
| `/commands`, `/features`, `/docs`, `/premium` | Information pages |
| `/privacy`, `/terms` | Legal pages |
| `/servers`, `/guild/:id` | Dashboard after logging in with Discord: overview with setup checklist and permission check, settings for every module, moderation case browser (filters and CSV export), dashboard activity log and confession moderation |
| `/leaderboard/:id` | Public server leaderboard |
| `/admin` | Owner only: schedule maintenance, post incidents, add changelog entries |

The site has a light and a dark theme, works on phones, tablets and desktops, and has custom 404 and 500 pages, per-page titles, Open Graph tags, a sitemap and a web manifest.

### How status tracking works

- Every minute the bot checks the Discord gateway, the Discord API and the database, and adds the result to the current day.
- If something is wrong for two checks in a row, an incident opens by itself and closes when things recover.
- On startup the bot compares the time with its last heartbeat. A gap longer than 2.5 minutes is recorded as downtime with an incident.
- Time inside a maintenance window is shown as maintenance and does not count against uptime.
- Command usage is counted per day, so analytics history starts the day you deploy.

### JSON endpoints

```
GET /api/status      live snapshot, uptime, incidents, maintenance
GET /api/analytics   ?days=30
GET /api/changelog
GET /api/stats       servers, users, commands
```

## Safety tools

| Command | What it does |
| --- | --- |
| `/modlog set #channel` | Sends bans, kicks, warns, timeouts, removed messages and honeypot catches to a channel |
| `/logs setup #channel` | Logs message edits and deletes, joins and leaves, nickname and role changes, role and channel changes, voice activity and bans. Choose what with `/logs toggle` |
| `/honeypot setup` | Makes a trap channel. Anyone without moderator permissions who posts there is banned, softbanned, kicked or timed out |
| `/verify setup role:@Member` | Posts a Verify button. Mode `question` asks a small maths question first |
| `/confess` | Anonymous confession. Moderators set it up with `/confession setup` and can add a review channel |
| `/confession reveal` | Shows the sender of a confession. Every reveal is written to the mod-log and the dashboard activity log |

Notes: logging deleted and edited messages needs the bot to keep a few recent messages in memory (50 per channel for 30 minutes). The bot needs the Ban Members, Kick Members, Moderate Members, Manage Roles and Manage Channels permissions for these features, and its role must sit above the verified role.

## Setup

You need Node.js 22. Everything is stored in a local SQLite file (`bot.db`).

1. Create an application at https://discord.com/developers/applications, add a bot, and turn on the Server Members and Message Content intents.
2. Add `BASE_URL/callback` as an OAuth2 redirect.
3. Copy `.env.example` to `.env` and fill it in. Keep `SESSION_SECRET` stable between deployments; production startup requires at least 32 characters. It is also used to encrypt database backups.
4. Install and start:

```bash
npm install
npm test
npm start
```

`npm test` runs startup-configuration, command-registry, Bagh-Chal rules, dashboard security and JavaScript syntax checks. These automated checks do not connect to Discord or replace a live test server.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `BOT_TOKEN` | yes | Bot token |
| `CLIENT_ID` | yes | Application ID |
| `CLIENT_SECRET` | yes | OAuth2 secret for dashboard login |
| `BASE_URL` | yes | Public website address, e.g. `https://nika.is-a.bot` |
| `SESSION_SECRET` | yes in production | Stable random string of at least 32 characters for login cookies and encrypted backups |
| `PORT` | no | Website port, default 3000 |
| `PREFIX` | no | Text command prefix, default `Nika` |
| `BOT_NAME` | no | Fallback name on the website, default NikaBot |
| `OWNER_IDS` | no | Comma-separated Discord user IDs allowed to open `/admin` |
| `SUPPORT_URL` | no | Support server link |
| `CONTACT_EMAIL`, `OPERATOR_NAME`, `LEGAL_JURISDICTION` | no | Shown on the privacy policy and terms |
| `MUSIC_SOURCE` | no | `soundcloud` (default), `audius`, `archive`, `jamendo` or `youtube` |
| `JAMENDO_CLIENT_ID` | no | Enables the Jamendo source |
| `DATABASE_PATH` | no | SQLite file path. Use an absolute path on a persistent disk, such as `/var/data/bot.db` |
| `BACKUP_CHANNEL_ID` | no | Private Discord channel for encrypted database backups |
| `BACKUP_RESTORE_REQUIRED` | no | Set `true` on a recovery host to stop startup rather than silently starting with an empty database if restore fails |
| `STREAM_URL` | no | Twitch or YouTube link for the streaming status |
| `GITHUB_TOKEN` | no | Raises the GitHub API limit for `/github` |

Never commit `.env`. It is listed in `.gitignore`.


### Render deployment and emergency recovery

- The `npm start` script runs `boot.js`, which attempts to restore a missing database before `index.js` opens SQLite.
- For a Render persistent disk, mount it at `/var/data` and set `DATABASE_PATH=/var/data/bot.db`. A persistent disk is preferable to relying only on remote backups.
- Configure `BACKUP_CHANNEL_ID` with a private Discord channel where only the bot and trusted administrators have access. Backups are encrypted before upload.
- Keep the same `SESSION_SECRET` on every host. Changing it makes older encrypted backups unreadable. If `SESSION_SECRET` is not set, the bot falls back to `BOT_TOKEN`, so rotating the bot token can also prevent old backups from decrypting.
- On a standby host, set the same `BOT_TOKEN`, `CLIENT_ID`, `SESSION_SECRET` and `BACKUP_CHANNEL_ID`; set `BACKUP_RESTORE_REQUIRED=true` so it will not silently start with a blank database when recovery was expected.
- Before starting the standby bot, stop the Render instance. Never run two instances with the same bot token at the same time.
- This is a manual recovery process, not automatic failover. Test restoration on a separate copy before relying on it for an incident.

## Project structure

```text
NikaBot/
├── index.js                  # Discord client entry point
├── boot.js                   # Preflight and backup recovery
├── package.json
├── .env.example               # Environment template (no secrets)
├── assets/fonts/              # Bundled card-rendering fonts
├── data/changelog.json        # Tracked changelog seed data
└── src/
    ├── commands/slash/        # Slash-command definitions
    ├── core/                  # Database, backup, security, jobs, monitoring
    ├── dashboard/             # Dashboard routes, pages, layout and styles
    ├── features/              # Music, community, moderation, economy and fun
    └── utils/                 # Shared helpers, embeds and card rendering
```

All application modules live under `src/`. Only `index.js` and `boot.js` remain as root-level JavaScript entry points.

To add a changelog entry, edit `data/changelog.json` or use `/admin`.


## Release and deployment checks

Before publishing or moving this bot to a new host, follow [the release checklist](docs/RELEASE_CHECKLIST.md). In particular, keep the SQLite database on persistent storage, use a stable `SESSION_SECRET`, configure the exact Discord OAuth callback URL, and test the bot in a private Discord server before inviting it broadly.
