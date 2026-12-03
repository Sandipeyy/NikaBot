# NikaBot V2

NikaBot V2 is a fresh, modular rebuild of NikaBot. It keeps the NikaBot identity while replacing the previous implementation with a clean foundation.

## Current features

- discord.js v14 and JavaScript on Node.js 22
- Slash commands and case-insensitive `nika` prefix commands (`nika`, `Nika`, `NIKA`)
- General information commands: help, ping, about, botinfo, serverinfo, userinfo, avatar and invite
- Moderation foundation: ban, kick, timeout, warn, warnings, purge, lock and unlock
- NikaStats voice-channel counters for members, online, idle, DND, bots and boosts
- Per-server NikaStats configuration stored in SQLite
- Automatic counter refresh after member and presence changes, plus a 10-minute refresh
- Welcome and goodbye messages with per-server channels, editable text, embeds and previews
- Welcome placeholders for user mention, username, server name and member count
- Configurable AutoMod for invite links, ordinary links, mention spam and repeated messages
- Honeypot channel with persistent catch totals and recent catch history
- Community progression with message XP, levels, rank cards in text form and server leaderboards
- Reputation points with one-use-per-member limits to prevent farming
- Daily virtual coin rewards, streaks and balance checks
- Private support tickets with staff access controls
- Community suggestions with voting reactions and staff review statuses
- Persistent reminders with create, list and cancel commands
- Economy shop with virtual item purchases, consumables and collectibles
- Persistent inventory, transaction history and coin leaderboard
- Daily and weekly quests with claimable virtual coin rewards
- Trivia and word scramble mini-games with cooldowns and non-wagering rewards
- Collectible achievements and profile progression rewards
- Bot activity message: Watching you <3
- Shared moderation checks for member hierarchy and bot permissions
- Moderation actions, warnings and honeypot catches stored in SQLite
- Automatic command and event loading
- Protected web dashboard with server analytics, command usage and activity trends
- Daily aggregate analytics stored without message content or member-level tracking
- Versioned SQLite migrations, centralized logging and graceful shutdown
- Automated tests and architecture checks

Music and AI chat features are not part of V2.

## Requirements

- Node.js 22
- A Discord application and bot token
- Message Content Intent enabled in the Discord Developer Portal if prefix commands are enabled
- Server Members Intent enabled for member-related commands and bot counts
- Presence Intent enabled for online, idle and DND counters
- Manage Messages permission for AutoMod and honeypot deletion
- Manage Server permission for AutoMod and honeypot configuration

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in `BOT_TOKEN` and `CLIENT_ID`.
3. Enable Server Members Intent, Message Content Intent and Presence Intent in the Discord Developer Portal.
4. Start the bot with `npm start`.
5. Run checks with `npm run check`.
6. To enable the dashboard, set a random `DASHBOARD_TOKEN` (at least 32 characters) and expose `DASHBOARD_PORT` or Render's `PORT`.

Never commit `.env`, bot tokens, or database files.

## NikaStats

Run `/stats setup` or `nika stats setup` in a server where you have Manage Channels permission. NikaBot creates a NikaStats category with locked voice-channel counters. Use `/stats config`, `/stats add`, `/stats remove`, `/stats refresh` and `/stats disable` to manage them.

Counter names update after member joins/leaves and presence changes, with a periodic refresh every 10 minutes. Discord's Presence Intent is required for online, idle and DND values. The bot loads the server member list when NikaStats is enabled so the bot counter can be calculated.

## Welcome and goodbye

Use `/welcome set-channel` to choose a welcome or goodbye channel, then `/welcome set-message` to customize the text. Set the optional embed setting to choose between an embed and a plain message. Run `/welcome preview` to check the result, `/welcome config` to review the setup, or `/welcome disable` to pause both messages without deleting the saved configuration.

Supported placeholders:

- `{user}` — mention the member
- `{username}` — member username
- `{server}` — server name
- `{memberCount}` — current server member count

The bot needs View Channel and Send Messages permissions in the selected channel. Embed messages also require Embed Links.

Prefix examples:
- `nika welcome set-channel welcome #welcome`
- `nika welcome set-channel goodbye #goodbye`
- `nika welcome set-message welcome Welcome {user} to {server}!`
- `nika welcome preview welcome`

## AutoMod

Run `/automod enable` to turn on automatic message filtering. Configure link and invite filtering with `/automod links enabled:true` and `/automod invites enabled:true`. Use `/automod mention-limit count:5` to set the mention threshold and `/automod status` to review settings.

AutoMod removes matching messages only; it does not automatically ban, kick or timeout members. Moderators with Manage Messages are exempt. The bot needs Manage Messages in channels where filtering is enabled.

## Honeypot

Create a private text channel that regular members should not post in, then run `/honeypot set-channel #channel`. Messages from non-moderators in that channel are deleted and recorded. Use `/honeypot status` to see the channel and **total caught**, `/honeypot recent` to view the latest catches, and `/honeypot disable` to stop monitoring without deleting history.

Honeypot catches are stored separately for each server. A catch is logged for moderators to review; triggering it does not automatically punish the member. The bot needs View Channel and Manage Messages in the honeypot channel.

## Community progression

XP and levels are enabled by default. Members earn 15–25 XP from normal server messages, with a per-member cooldown. Bot messages and NikaBot prefix commands do not earn XP. Use `/rank`, `/profile` and `/leaderboard` to view progress. Use `/rep @member` to give one reputation point per giver in each server; self-reputation and repeat farming are blocked.

`/daily` grants the server’s configured virtual coin reward once every 24 hours. `/balance` checks a wallet, and `/profile` includes the daily streak. These coins are only progression points; there are no betting or gambling commands. Server managers can use `/progression enable`, `/progression disable`, `/progression cooldown seconds:<15–3600>` and `/progression daily-reward amount:<1–100000>`.

Prefix examples: `nika rank`, `nika leaderboard`, `nika profile`, `nika rep @member`, `nika daily`, `nika balance` and `nika progression status`.

## Economy expansion

Use `/shop` to browse virtual items, `/buy item:<id>` to purchase, `/inventory` to view owned items, and `/use item:<id>` to use consumables. `/transactions` shows recent wallet activity, while `/economy-leaderboard` ranks server wallets. Collectibles can only be purchased once; consumables are removed when used.

`/quests` shows daily and weekly message/game objectives. Claim completed rewards with `/quest-claim period:<daily|weekly> quest:<messages|games>`. Message quests progress from normal server messages; game quests progress from correct trivia or word answers. `/trivia` starts a question and `/trivia-answer number:<1|2|3>` submits the answer. `/word` starts a scramble and `/word-answer word:<answer>` submits it. Both games have a one-minute cooldown and two-minute answer window. `/achievements` shows unlocked and locked achievements.

Virtual coins have no real-world value. The economy has no betting, wagering, casino or cash-out mechanics.

## Tickets

A server manager configures the ticket category with `/ticket setup category:<category>` and can optionally assign a support role. Members use `/ticket open` to create a private channel and `/ticket close` to close it. A member can have one open ticket at a time; the ticket owner or support staff can close it. The bot needs Manage Channels and permission to view the configured category. Prefix examples: `nika ticket setup #support-category @Support` and `nika ticket open I need help`.

## Suggestions

A server manager sets the destination with `/suggestion setup channel:<channel>` and can optionally choose a review role. Members submit ideas with `/suggestion submit idea:<text>`. Suggestions are posted with 👍 and 👎 reactions and receive an ID. Staff can use `/suggestion review id:<id> status:<considering|accepted|rejected>` to update the public status. Prefix examples: `nika suggestion setup #suggestions @Reviewers`, `nika suggestion submit Add more events`, and `nika suggestion review 12 accepted`.

## Reminders

Use `/remind create in:<20m|3h|1d> message:<text>` to schedule a reminder in the current channel. Times from 1 minute to 30 days are supported. Use `/remind list` to see your pending reminders and `/remind cancel id:<id>` to cancel one. Prefix examples: `nika remind create 20m Check the project`, `nika remind list` and `nika remind cancel 3`. Reminders are stored in SQLite and checked every 15 seconds; the bot needs permission to view and send messages in the selected channel.

## Dashboard and analytics

Set `DASHBOARD_TOKEN` to a private random secret of at least 32 characters and set `DASHBOARD_PORT` to the port exposed by your host. On a Render Web Service, Render provides `PORT` automatically; the bot listens on that port when the dashboard token is configured. Open the service URL and enter the token in the dashboard login screen. Keep the token private and never commit it.

The dashboard includes all-server and per-server views, message and command totals, member joins, moderation command counts, daily activity charts and most-used commands for 7, 30 or 90 days. Analytics store aggregate daily counts only; message content and individual member activity are not stored. Data is retained for up to 90 days. The `/health` endpoint is available for host health checks; dashboard API routes require the bearer token.

The dashboard is read-only. Server selection uses the bot's currently connected servers. Existing bot commands continue to work when the dashboard is disabled by leaving the dashboard port unset.

## Render persistence

For persistent SQLite data on Render, attach a persistent disk mounted at `/var/data` and set `DATABASE_PATH=/var/data/nikabot.sqlite`. A path in the ordinary service filesystem is not a substitute for a persistent disk.

## Prefix command examples

- `nika help`
- `Nika ping`
- `NIKA userinfo @member`
- `nika ban @member Spamming`
- `nika timeout @member 15 Repeated disruption`
- `nika purge 10`
- `nika stats setup`
- `nika automod status`
- `nika honeypot status`
- `nika honeypot set-channel #honeypot`

Slash commands are registered automatically when the bot starts. Global command updates can take a little while to appear in Discord.

New commands should be added as individual modules under `src/commands/<category>/`. Each command exports a slash-command definition and a shared execute function so slash and prefix invocations use the same command implementation.
