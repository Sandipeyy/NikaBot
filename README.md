# NikaBot V3

NikaBot V3 is a fresh, modular rebuild of NikaBot. It keeps the existing NikaBot identity while replacing the previous implementation with a clean foundation.

## Current foundation

- discord.js v14 and JavaScript on Node.js 22
- Slash commands and case-insensitive nika prefix commands (nika, Nika, NIKA)
- Automatic command and event loading
- SQLite with versioned migrations
- Centralized logging and graceful shutdown
- Automated tests and architecture checks

The dashboard is intentionally deferred until the bot core is stable. Music and AI chat features are not part of V3.

## Requirements

- Node.js 22
- A Discord application and bot token
- The Message Content Intent enabled in the Discord Developer Portal if prefix commands are enabled

## Setup

1. Install dependencies with npm install.
2. Copy .env.example to .env and fill in BOT_TOKEN and CLIENT_ID.
3. Enable Server Members Intent and Message Content Intent in the Discord Developer Portal. Message Content is required for prefix commands.
4. Start the bot with npm start.
5. Run checks with npm run check.

Never commit .env, bot tokens, or database files.

## Render persistence

For persistent SQLite data on Render, attach a persistent disk mounted at /var/data and set DATABASE_PATH to /var/data/nikabot.sqlite. A path in the ordinary service filesystem is not a substitute for a persistent disk. Keep backups as a separate disaster-recovery layer; the disk is the primary database location.

## Initial commands

- /help and nika help
- /ping and nika ping
- /about and nika about
- /serverinfo and nika serverinfo

New commands should be added as individual modules under src/commands/<category>/. Each command exports a slash-command definition and a shared execute function so slash and prefix invocations use the same business logic.
