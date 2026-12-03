# NikaBot V2

NikaBot V2 is a fresh, modular rebuild of NikaBot. It keeps the NikaBot identity while replacing the previous implementation with a clean foundation.

## Current features

- discord.js v14 and JavaScript on Node.js 22
- Slash commands and case-insensitive `nika` prefix commands (`nika`, `Nika`, `NIKA`)
- General information commands: help, ping, about, botinfo, serverinfo, userinfo, avatar and invite
- Moderation foundation: ban, kick, timeout, warn, warnings, purge, lock and unlock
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
- Server Members Intent enabled for member-related commands

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in `BOT_TOKEN` and `CLIENT_ID`.
3. Enable Server Members Intent and Message Content Intent in the Discord Developer Portal.
4. Start the bot with `npm start`.
5. Run checks with `npm run check`.

Never commit `.env`, bot tokens, or database files.

## Render persistence

For persistent SQLite data on Render, attach a persistent disk mounted at `/var/data` and set `DATABASE_PATH=/var/data/nikabot.sqlite`. A path in the ordinary service filesystem is not a substitute for a persistent disk.

## Prefix command examples

- `nika help`
- `Nika ping`
- `NIKA userinfo @member`
- `nika ban @member Spamming`
- `nika timeout @member 15 Repeated disruption`
- `nika purge 10`

Slash commands are registered automatically when the bot starts. Global command updates can take a little while to appear in Discord.

New commands should be added as individual modules under `src/commands/<category>/`. Each command exports a slash-command definition and a shared execute function so slash and prefix invocations use the same business logic.
