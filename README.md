# NikaBot

NikaBot is an English-language Discord bot with community tools, moderation, a virtual economy, games, music, and a responsive web dashboard.

- Website: https://nika.is-a.bot
- Runtime: Node.js 22
- Library: discord.js 14
- Database: SQLite
- License: MIT — see [LICENSE](LICENSE).

## Features

- **Community:** welcome and goodbye messages, image cards, autoroles, tickets, suggestions, polls, giveaways, birthdays, AFK, reaction roles, starboard, and temporary voice channels.
- **Moderation and safety:** warnings, moderation cases, kick, ban, timeout, purge, channel controls, auto-moderation, logs, raid mode, honeypot, verification, and confession review.
- **Economy and progression:** daily rewards, work, payments, shop, inventory, leaderboards, XP, levels, rank cards, animal collection, and pets.
- **Games:** Bagh-Chal against NikaBot or another member, plus casual and virtual-coin games.
- **Music:** an early-stage voice player with multiple source integrations. Availability depends on the source and hosting environment; see `/music status`.
- **Website and dashboard:** Discord OAuth login, server settings, moderation tools, analytics, changelog, public status information, and owner-only operations.
- **Utilities and fun:** weather, dictionary, wiki, translation, GitHub lookups, and reaction commands.

Use `/help` or `Nika help` to discover commands. For command details, use `/help command` or `Nika help command`. Most slash commands also have a text-prefix equivalent. The default prefix is `Nika`.

## Requirements

- Node.js 22
- A Discord application and bot token
- Persistent storage for the SQLite database in production
- A public HTTPS URL and Discord OAuth credentials if dashboard login is enabled

## Setup

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications), add a bot, and enable the **Server Members** and **Message Content** privileged intents.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and configure the values you need. Never commit `.env`.
4. For dashboard OAuth, add the exact `BASE_URL/callback` URL to the application's OAuth2 redirect URLs.
5. Run checks and start the bot:

   ```bash
   npm test
   npm start
   ```

`npm start` runs `boot.js`, which validates startup configuration and attempts database recovery before loading the Discord client.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `BOT_TOKEN` | Required Discord bot token. |
| `CLIENT_ID` | Required Discord application ID for slash-command registration and dashboard OAuth. |
| `CLIENT_SECRET` | Discord OAuth secret for dashboard sign-in. |
| `BASE_URL` | Public website origin; configure it for production OAuth. |
| `SESSION_SECRET` | Stable random secret of at least 32 characters in production. Also used by backup encryption. |
| `PORT` | Website port; defaults to 3000 when no host port is provided. |
| `PREFIX` | Default text-command prefix; defaults to `Nika`. |
| `OWNER_IDS` | Comma-separated Discord user IDs allowed to access owner tools. |
| `DATABASE_PATH` | SQLite path. Use persistent storage in production. |
| `BACKUP_CHANNEL_ID` | Optional private channel for encrypted database backups. |
| `BACKUP_RESTORE_REQUIRED` | Set to `true` on a recovery host when startup must fail if restore fails. |
| `TRUST_PROXY` | Enable only behind a trusted reverse proxy. |
| `BOT_NAME`, `SUPPORT_URL` | Optional website branding and support link. |
| `CONTACT_EMAIL`, `OPERATOR_NAME`, `LEGAL_JURISDICTION` | Optional details for website legal pages. |
| `MUSIC_SOURCE`, `JAMENDO_CLIENT_ID`, `MUSIC_PROXY`, `YTDLP_PATH`, `YTDLP_COOKIES` | Optional music source and playback settings. |
| `STREAM_URL` | Optional streaming activity URL. |
| `GITHUB_TOKEN` | Optional token for higher GitHub API limits. |

See [`.env.example`](.env.example) for the full template. Never publish bot tokens, OAuth secrets, session secrets, or private server data.

## Deployment notes

- Run only one active instance for a given bot token and SQLite database.
- Store `DATABASE_PATH` on persistent storage. Temporary filesystems can lose the database on restart or replacement.
- Keep `SESSION_SECRET` stable and private. Changing it can make existing encrypted backups unreadable.
- Restrict the backup channel to the bot and trusted administrators.
- Set the Discord OAuth redirect URL to exactly `BASE_URL/callback`.
- CI does not prove live Discord login, OAuth, music playback, or database recovery. Test these flows in a private server before broad release.

## Tests

Run `npm test`. The suite covers startup configuration, command registry validation, Bagh-Chal engine rules, dashboard request security, and JavaScript syntax. It does not perform live Discord or production-service tests.

See [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) before deployment or release.

## Repository layout

```text
NikaBot/
├── .github/workflows/       # CI
├── assets/fonts/            # Fonts used by generated cards
├── data/                    # Website changelog data
├── docs/                    # Release guidance
├── scripts/                 # Tests and syntax checks
├── src/
│   ├── commands/slash/      # Slash command definitions
│   ├── core/                # Database, startup, backups and monitoring
│   ├── dashboard/           # Website and dashboard
│   ├── features/             # Community, economy, games, moderation, music
│   └── utils/                # Shared helpers and card rendering
├── boot.js                  # Startup validation and database recovery
├── index.js                 # Discord client entry point
├── package.json
└── README.md
```

## Contributing

Keep changes focused, preserve the existing module structure, and run `npm test` before submitting changes. Do not include local databases, generated binaries, credentials, or private server data.

## License

NikaBot's project code is licensed under the MIT License. Third-party dependencies and bundled fonts remain subject to their respective licenses.
