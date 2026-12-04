# NikaBot

NikaBot is a Discord bot focused on practical, data-backed community tools.

## Current command group: Server Intelligence

The first implementation includes:

| Command | Purpose |
| --- | --- |
| `/serverpulse` | Server activity, observed engagement, message volume and recent joins/departures |
| `/memberinsights member:` | Observed message contribution, last-seen time and recorded join/leave events |
| `/inactive days:` | Lists tracked members with no observed message during the selected period |
| `/growthreport days:` | Counts joins and departures recorded after the bot was installed |
| `/serverhealth` | Checks the bot's core permissions and channel visibility |
| `/activitymap` | Shows the busiest UTC hours based on observed messages |

These commands are also available with the `Nika` prefix, for example `Nika serverpulse` and `Nika memberinsights @member`.

## Data and limitations

- SQLite stores activity locally in `data/nikabot.sqlite`.
- Message counts and last-seen information begin when NikaBot is running and has access to a channel.
- Join and departure history begins when NikaBot is installed; earlier history cannot be reconstructed.
- `/inactive` can only list members whose messages NikaBot has observed. It cannot identify members who have never sent a message.
- Activity-map times are UTC.
- No message content is stored; only user IDs, counts and timestamps are recorded.

## Setup

Requires Node.js 22 and a Discord application.

1. Copy `.env.example` to `.env`.
2. Set `BOT_TOKEN` and `CLIENT_ID`. Optionally set `GUILD_ID` for instant guild-only command registration while testing.
3. Enable the **Server Members Intent** and **Message Content Intent** in the Discord Developer Portal. Message Content is needed for the `Nika` prefix commands; slash commands do not need it.
4. Install dependencies with `npm install`.
5. Register slash commands with `npm run deploy`.
6. Start the bot with `npm start`.

The bot needs View Channels, Send Messages, Embed Links and Read Message History for the channels it should monitor. Give it permission to view the channels whose activity should be counted.

Never commit `.env` or the SQLite database.
