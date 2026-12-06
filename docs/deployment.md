# Deployment

The website, API and bot are deployed separately. The website and bot run on Render; the API runs as a Cloudflare Worker.

## 1. Prepare the API resources

In the Cloudflare dashboard:

1. Create a D1 database named `nikabot`.
2. Open the database's Console and run the SQL in `workers/api/migrations/0001_auth.sql` from this repository.
3. Create a KV namespace for bot status.

Copy both resource IDs. In GitHub, edit `workers/api/wrangler.toml` and replace:

- `REPLACE_WITH_CLOUDFLARE_D1_ID` with the D1 database ID.
- `REPLACE_WITH_CLOUDFLARE_KV_ID` with the KV namespace ID.
- `https://your-domain.example` with the website's exact public origin.
- `SET_IN_CLOUDFLARE_DASHBOARD` with the Discord application ID.
- `https://your-worker.workers.dev/auth/callback` with the Worker callback URL after its name is reserved.
- `https://your-bot-service.onrender.com` with the private bot's Render service URL.

Keep the bindings named `DB` and `STATUS_KV`.

## 2. Connect the API to GitHub

In Cloudflare, open **Workers & Pages** and create a Worker from the Git repository:

- Repository: `Sandipeyy/NikaBot`
- Production branch: `main`
- Root directory: `workers/api`
- Worker name: `nikabot-api` (it must match `wrangler.toml`)
- Deploy command: `npx wrangler deploy`

Cloudflare's Git integration will deploy the Worker when the connected branch receives a commit. See the [Workers Builds guide](https://developers.cloudflare.com/workers/ci-cd/builds/).

In the Worker settings, add these secrets:

- `DISCORD_CLIENT_SECRET`
- `SESSION_SECRET` — a long, random value used to protect sessions and stored tokens
- `STATUS_INGEST_TOKEN` — shared with the private bot for status reports
- `BOT_SETTINGS_TOKEN` — shared with the private bot for dashboard settings

The non-secret values are kept in `wrangler.toml`. Never put secrets in GitHub.

## 3. Configure the private bot

In the private bot's Render environment, set:

- `NIKA_DASHBOARD_API_TOKEN` — the same value as `BOT_SETTINGS_TOKEN`
- `STATUS_API_URL` — `https://YOUR-WORKER.workers.dev/internal/heartbeat`
- `STATUS_INGEST_TOKEN` — the same value as the Worker secret

Deploy the private bot after adding these values. Its database must use persistent storage.

## 4. Deploy the website

Create or update the Render Static Site from the repository root:

- Build command: `npm install && npm run build`
- Publish directory: `apps/web/dist`
- Environment variable: `VITE_API_URL=https://YOUR-WORKER.workers.dev`

`VITE_API_URL` is public and embedded in the website build. Do not put Discord credentials or shared service tokens in the website environment.

## 5. Set up Discord sign-in

In the Discord Developer Portal, add this exact OAuth2 redirect URL:

`https://YOUR-WORKER.workers.dev/auth/callback`

The Worker `APP_ORIGIN` must exactly match the website origin. The redirect URL must exactly match `DISCORD_REDIRECT_URI`.

For reliable browser sessions, connect the website and API to subdomains of the same custom domain (for example, `www.example.com` and `api.example.com`). The default Render and `workers.dev` addresses are cross-site, and some browser privacy settings may block their session cookie.

## 6. Check the deployment

1. Open `/health` on the Worker URL. The API should report that it is available.
2. Open `/status`. The bot remains `unknown` until it sends a valid heartbeat.
3. Open the website and sign in with Discord.
4. Confirm your manageable servers load and that NikaBot is detected in the expected servers.
5. Save a supported setting, reload the dashboard and confirm it persisted.
6. Confirm the status page reports the bot as operational.

A successful API health check does not prove Discord sign-in, bot settings or heartbeat delivery works. Test each separately.
