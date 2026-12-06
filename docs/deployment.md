# Deployment

The website, API and bot run as separate services.

## 1. Cloudflare Worker

Create the D1 database and KV namespace, then put their IDs in `workers/api/wrangler.toml`. Apply the migration:

```bash
npx wrangler d1 migrations apply nikabot --remote
```

Set these Worker variables:

| Variable | Value |
| --- | --- |
| `APP_ORIGIN` | Exact public Render website origin, with no trailing slash |
| `DISCORD_CLIENT_ID` | Application ID from the Discord Developer Portal |
| `DISCORD_REDIRECT_URI` | `https://YOUR-WORKER.workers.dev/auth/callback` |
| `BOT_SETTINGS_URL` | Base URL of the private bot's Render web service |

Add these Worker secrets:

- `DISCORD_CLIENT_SECRET`
- `SESSION_SECRET` — a long, random value used to protect sessions and stored tokens
- `STATUS_INGEST_TOKEN` — shared with the private bot for status reports
- `BOT_SETTINGS_TOKEN` — shared with the private bot for dashboard settings

Deploy the Worker from `workers/api` with Wrangler. Keep the D1 and KV bindings named `DB` and `STATUS_KV`.

For local Worker development, copy `.dev.vars.example` to `.dev.vars` and replace the example values. Do not commit `.dev.vars`.

## 2. Private bot service

In the private bot's Render environment, set:

- `NIKA_DASHBOARD_API_TOKEN` — the exact same value as the Worker secret `BOT_SETTINGS_TOKEN`
- `STATUS_API_URL` — `https://YOUR-WORKER.workers.dev/internal/heartbeat`
- `STATUS_INGEST_TOKEN` — the exact same value as the Worker secret `STATUS_INGEST_TOKEN`

The bot service must use persistent storage for its database. Deploy the bot changes before testing dashboard settings.

## 3. Render website

Create or update the Render Static Site using the repository root:

- Build command: `npm install && npm run build`
- Publish directory: `apps/web/dist`
- Environment variable: `VITE_API_URL=https://YOUR-WORKER.workers.dev`

The website's `VITE_API_URL` is public and is embedded at build time. Never put Discord secrets or shared service tokens in the website environment.

## 4. Discord OAuth

In the Discord Developer Portal, add the exact Worker callback URL as an OAuth2 redirect:

`https://YOUR-WORKER.workers.dev/auth/callback`

The website origin, Worker `APP_ORIGIN`, and OAuth redirect must match the deployed values exactly. If the Render service URL changes, update `APP_ORIGIN` and rebuild the website if its `VITE_API_URL` changed.

## 5. Verify the connection

1. Open `https://YOUR-WORKER.workers.dev/health`; the API should report that it is available.
2. Open `https://YOUR-WORKER.workers.dev/status`; the bot remains `unknown` until a valid heartbeat arrives.
3. Sign in on the website and confirm that manageable Discord servers load.
4. Select a server where the bot is present, change a supported setting, save, then reload the page to confirm it persisted.
5. Confirm the status page reports the bot as operational after the bot has sent a heartbeat.

A successful API health check does not prove the bot settings connection or Discord sign-in works. Test each step separately.
