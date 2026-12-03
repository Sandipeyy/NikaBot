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
- Shared moderation checks for member hierarchy and bot permissions
- Moderation actions and warnings stored in SQLite
- Automatic command and event loading
- Versioned SQLite migrations, centralized logging and graceful shutdown
- Automated tests and architecture checks

The dashboard is intentionally deferred until the bot core is stable. Music and AI chat features are not part of V2.

## Requirements

- Node.js 22
- A Discord application and bot token
- Message Content Intent enabled in the Discord Developer Portal if prefix commands are enabled
- Server Members Intent enabled for member-related commands and bot counts
- Presence Intent enabled for online, idle and DND counters

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in `BOT_TOKEN` and `CLIENT_ID`.
3. Enable Server Members Intent, Message Content Intent and Presence Intent in the Discord Developer Portal.
4. Start the bot with `npm start`.
5. Run checks with `npm run check`.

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

Slash commands are registered automatically when the bot starts. Global command updates can take a little while to appear in Discord.

New commands should be added as individual modules under `src/commands/<category>/`. Each command exports a slash-command definition and a shared execute function so slash and prefix invocations use the same command implementation.
