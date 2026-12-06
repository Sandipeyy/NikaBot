# Deployment

NikaBot's website, API and Discord bot are deployed as separate services. The production website runs on the existing Render Web Service, the API runs on Cloudflare Workers, and the private Discord bot runs on Render.

Do not create a second website service as part of this setup.

## Service map

| Service | Production address | Host |
| --- | --- | --- |
| Website | https://nika.is-a.bot | Render Web Service |
| API | https://nikabot-api.977senpai.workers.dev | Cloudflare Worker |
| Discord bot service | https://nikamusicbot.onrender.com | Private Render Web Service |
| Audio connection service | Managed separately by the bot deployment | Render |

The audio connection service is not the bot's dashboard API base URL.

## 1. Website on Render

Use the existing website Web Service connected to \`Sandipeyy/NikaBot\`.

**Build command**

\`\`\`sh
npm install --include=dev && npm run build
\`\`\`

**Start command**

\`\`\`sh
npm run preview --workspace @nikabot/web -- --host 0.0.0.0 --port $PORT
\`\`\`

Set this environment variable on the website service:

| Variable | Value |
| --- | --- |
| \`VITE_API_URL\` | \`https://nikabot-api.977senpai.workers.dev\` |

Vite reads \`VITE_API_URL\` during the build. Rebuild the website after changing it.

Do not put Discord secrets, session secrets or bot service tokens in the website environment.

## 2. Cloudflare Worker

The Worker source and Wrangler configuration are in \`workers/api\`.

The production deployment uses the repository root and this deploy command:

\`\`\`sh
npx wrangler deploy --config workers/api/wrangler.toml
\`\`\`

The Worker requires these environment values:

| Name | Type | Value or purpose |
| --- | --- | --- |
| \`APP_ORIGIN\` | Variable | \`https://nika.is-a.bot\` |
| \`DISCORD_CLIENT_ID\` | Variable | Discord application ID |
| \`DISCORD_REDIRECT_URI\` | Variable | \`https://nikabot-api.977senpai.workers.dev/auth/callback\` |
| \`BOT_SETTINGS_URL\` | Variable | \`https://nikamusicbot.onrender.com\` |
| \`DISCORD_CLIENT_SECRET\` | Secret | Discord OAuth client secret |
| \`SESSION_SECRET\` | Secret | Long, random session-signing/encryption secret |
| \`BOT_SETTINGS_TOKEN\` | Secret | Shared with the private bot service |
| \`STATUS_INGEST_TOKEN\` | Secret | Shared with the private bot service |

The Worker also needs these bindings:

- \`DB\`: the NikaBot D1 database.
- \`STATUS_KV\`: the namespace used to store the latest bot heartbeat.

Keep the binding names and resource IDs in \`workers/api/wrangler.toml\` aligned with the resources attached to the deployed Worker.

## 3. Discord OAuth configuration

In the Discord Developer Portal, open the application's OAuth2 settings and register this redirect URL:

\`\`\`text
https://nikabot-api.977senpai.workers.dev/auth/callback
\`\`\`

The following values must match exactly:

- Discord Developer Portal redirect URL.
- Worker \`DISCORD_REDIRECT_URI\`.
- The redirect URI used in the OAuth token exchange.

The Worker \`APP_ORIGIN\` must be the website origin, without a path or trailing slash:

\`\`\`text
https://nika.is-a.bot
\`\`\`

The OAuth flow requests the scopes required to identify the user and list their Discord servers. Server-specific operations must still be authorized by the API.

## 4. Private bot service

Set the following environment variables on the private bot's existing Render service:

| Variable | Value |
| --- | --- |
| \`NIKA_DASHBOARD_API_TOKEN\` | Same secret value as Worker \`BOT_SETTINGS_TOKEN\` |
| \`STATUS_API_URL\` | \`https://nikabot-api.977senpai.workers.dev/internal/heartbeat\` |
| \`STATUS_INGEST_TOKEN\` | Same secret value as Worker \`STATUS_INGEST_TOKEN\` |

Keep all tokens private. The shared values must match on both services.

Deploy the bot after changing its environment. The bot should send authenticated heartbeats to the Worker.

## 5. Verify the deployment

Check each service separately:

1. Open \`https://nikabot-api.977senpai.workers.dev/health\`. The Worker should report that the API is available.
2. Open \`https://nikabot-api.977senpai.workers.dev/status\`. Confirm the response contains the expected services and a recent heartbeat.
3. Open \`https://nika.is-a.bot/status\`. Confirm the browser can load the status response.
4. Open \`https://nika.is-a.bot/dashboard\` and sign in with Discord.
5. Confirm manageable servers load and the bot is detected where it has been added.
6. Open a server and save a setting supported by the current dashboard API.

A successful \`/health\` response does not prove OAuth, server settings or heartbeat delivery is working. Verify each path independently.

## Troubleshooting

### Status works at the API URL but not on the website

Check that the website's \`VITE_API_URL\` is correct and that the website was rebuilt after the variable was set. Confirm the Worker \`APP_ORIGIN\` is exactly \`https://nika.is-a.bot\`.

### Discord sign-in is rejected

Check the Discord application ID and client secret in the Worker. Confirm the registered redirect URL and \`DISCORD_REDIRECT_URI\` are identical, then redeploy the Worker.

### Dashboard cannot load server settings

Confirm the private bot service is reachable at \`BOT_SETTINGS_URL\`, and that \`BOT_SETTINGS_TOKEN\` matches \`NIKA_DASHBOARD_API_TOKEN\`. The bot must be online and the Discord account must have the required server permissions.

### Bot status is unknown

Check that the bot service has the correct \`STATUS_API_URL\` and that its \`STATUS_INGEST_TOKEN\` matches the Worker secret. Confirm the Worker has the \`STATUS_KV\` binding and \`STATUS_INGEST_TOKEN\` secret configured.