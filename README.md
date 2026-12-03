# NikaBot V2

A modular Discord community bot built with **Node.js 22**, **discord.js v14** and **SQLite**. NikaBot V2 brings moderation, community tools, progression, a virtual economy and a lightweight analytics dashboard into one self-hosted bot.

> This is the V2 rebuild. Music playback and AI chat are intentionally outside its scope.

## Highlights

| Area | What's included |
| --- | --- |
| Core | Slash commands, case-insensitive `nika` prefix, command and event loaders |
| Community | Welcome and goodbye messages, tickets, suggestions, reminders, self-roles, verification and configurable event logs |
| Moderation | Ban, kick, timeout, warnings, purge, channel lock, AutoMod and honeypot |
| Server stats | Voice-channel counters for members, presence states, bots and boosts |
| Progression | Message XP, levels, rank, leaderboard, reputation, daily rewards and weekly activity reports |
| Virtual economy | Shop, inventory, collectibles, quests, achievements and trivia/word games |
| Custom presence | NikaBot activity including `Watching you <3` |
| Dashboard | Responsive HTML dashboard with aggregate activity, command analytics and moderation breakdowns |
| Storage | Versioned SQLite migrations and persistent feature data |

## Requirements

- Node.js **22.x**
- A Discord application and bot token
- A host that can keep a Node.js process running
- A persistent disk if you want SQLite data to survive host restarts or redeployments

## Getting started

1. Clone the repository and enter the project directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `BOT_TOKEN` and `CLIENT_ID`.
5. Enable only the privileged intents required by your enabled features in the Discord Developer Portal.
6. Invite the bot with the permissions your enabled features need.
7. Start NikaBot:

   ```bash
   npm start
   ```

The database is created automatically and pending SQL migrations are applied on startup. Keep the `.env` file and database out of version control.

## Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `BOT_TOKEN` | Yes | Discord bot token |
| `CLIENT_ID` | Yes | Discord application ID |
| `PREFIX` | No | Prefix command trigger; defaults to `nika` |
| `ENABLE_PREFIX_COMMANDS` | No | Set to `false` to disable prefix commands |
| `ENABLE_PRESENCE_STATS` | No | Set to `true` only when online/idle/DND counters are needed |
| `OWNER_IDS` | No | Comma-separated Discord user IDs for owner-only features |
| `DATABASE_PATH` | No | SQLite file path; defaults to `./data/nikabot.sqlite` |
| `NODE_ENV` | No | Runtime environment |
| `DASHBOARD_TOKEN` | Dashboard | Private dashboard secret, minimum 32 characters |
| `DASHBOARD_PORT` | Dashboard | Port to listen on when not supplied by the host |
| `PORT` | Host-provided | Used automatically by the dashboard on platforms such as Render |
| `BACKUP_DIR` | No | Backup output directory; defaults to `./backups` |

Generate a strong dashboard token with a password manager or a cryptographically secure random generator. Never put secrets in source files, screenshots, public issue reports or commit history.

## Discord intents and permissions

- **Message Content Intent** — required for prefix commands, AutoMod and message-based progression.
- **Server Members Intent** — required for member join/leave events, welcome messages and member counters.
- **Presence Intent** — optional; set `ENABLE_PRESENCE_STATS=true` only if you use presence counters.

Grant only the permissions needed by the features enabled in your servers. Depending on configuration, NikaBot may need View Channels, Send Messages, Embed Links, Read Message History, Manage Messages, Manage Channels, Manage Roles, Moderate Members, Kick Members, Ban Members and Add Reactions. Discord role hierarchy still applies to moderation actions.

## Feature guide

### Commands and moderation

NikaBot supports slash commands and case-insensitive prefix commands such as `nika`, `Nika` and `NIKA`. General commands cover help, latency, bot information, server information, user information, avatars and invites.

Moderation includes ban, kick, timeout, warnings, purge, lock and unlock. AutoMod can remove configured invite links, links, mention spam and repeated messages. Honeypot channels record and remove posts from non-moderators; a honeypot trigger does not automatically punish a member.

Commands have per-user, per-server cooldowns to reduce accidental repeats and spam. Moderation commands use a longer default cooldown.

Use /roles add to allow a role, /roles panel to post the selection menu, /autorole set to configure join roles, /verify setup to publish the verification button, and /logging set to choose a server event log channel. Event logs cover member joins/leaves and completed moderation actions, including the action type and target where applicable; use /logging disable to turn them off. Role assignment always checks the bot's role hierarchy and required permissions.

### Server stats

Use `/stats setup` to create voice-channel counters. Configuration commands let server managers add, remove, refresh and disable counters. Presence counters require the optional Presence Intent setting.

### Welcome and goodbye

Configure channels and message templates with the `/welcome` commands. Available placeholders are:

- `{user}` — member mention
- `{username}` — username
- `{server}` — server name
- `{memberCount}` — current member count

Use the preview and configuration commands before enabling the messages.

### Community tools

- **Tickets:** configure a category and optional support role, then let members open private support channels.
- **Suggestions:** publish suggestions with voting reactions and let authorized staff update their review status.
- **Reminders:** create, list and cancel reminders. They are stored in SQLite and delivered to the channel where they were created.
- **Self-roles:** moderators can allow up to 25 roles and post a persistent selection menu with /roles panel.
- **Autorole:** assign a configured role to members when they join.
- **Verification:** post a persistent verification button that grants the configured member role.
- **Weekly report:** use `/weekly` for the server's last seven days of messages, commands, member changes, moderation commands and top commands.

### Progression and virtual economy

Members earn message XP, gain levels, give reputation and claim daily virtual coins. The shop, inventory, collectibles, quests, achievements, trivia and word scramble expand the progression system.

Coins are virtual progression points only. There are no betting, wagering, casino or cash-out mechanics.

### Dashboard and analytics

The dashboard is a lightweight **HTML, CSS and JavaScript** page served by the bot. It includes all-server and per-server views, activity charts, message and command totals, joins, moderation command counts, top commands and moderation breakdowns for 7, 30 or 90 days.

Set `DASHBOARD_TOKEN` to a private secret of at least 32 characters and expose `DASHBOARD_PORT` (or use the host-provided `PORT`). Open the service URL and enter the token. API requests require bearer-token authentication and are rate-limited per client IP. The dashboard is read-only.

Analytics are stored as daily aggregate counts. Message content and individual member activity are not stored, and analytics rows are pruned after 90 days. The `/health` endpoint is available for platform health checks.

For production, put the dashboard behind your host's HTTPS endpoint. Do not expose the Node process directly to the public internet without TLS termination.

## Deployment

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for Render setup, persistent SQLite storage, environment variables, health checks and backup/restore guidance.

Important: a Render **Background Worker** does not expose an inbound HTTP dashboard. If you want the dashboard reachable, deploy NikaBot as a **Web Service** with a health-check path of `/health`. Attach a persistent disk mounted at `/var/data` and set:

```env
DATABASE_PATH=/var/data/nikabot.sqlite
DASHBOARD_TOKEN=your-long-random-secret
```

Render supplies `PORT` to a Web Service. Keep the dashboard token private. Persistent storage availability and pricing depend on the host plan.

## Development checks

Run the full local check suite before opening a change:

```bash
npm install
npm run check
npm audit --omit=dev
```

## Project structure

```text
src/
  commands/       Discord command modules by feature
  core/           Configuration, client, startup, shutdown, dashboard and command guard
  database/       SQLite connection, migrations and repositories
  events/         Discord event modules
  handlers/       Command, event, message and interaction routing
  services/       Reusable feature logic
dashboard/        Responsive HTML dashboard
scripts/          Architecture checks and database backup
test/             Automated tests
.github/          Continuous integration
```

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for the architecture rules.

## Security notes

- Never commit `.env`, Discord tokens, dashboard secrets, SQLite files or backups.
- Use a unique dashboard token with at least 32 characters and rotate it if exposed.
- Keep the dashboard behind HTTPS and restrict who can access its URL and token.
- Dashboard API requests are rate-limited; the current token is still a shared dashboard credential, not per-user Discord OAuth authorization.
- SQLite database and backup files are restricted to the owning account on POSIX hosts where file permissions are supported.
- Use a persistent disk for production SQLite data; ephemeral filesystems can lose data on redeploy.
- Back up the database regularly and keep backup copies outside the running service.
- Review Discord permissions and role hierarchy before enabling moderation features.

## License

NikaBot V2 is released under the [MIT License](LICENSE).
