# Deployment

This guide describes the service configuration without publishing private service addresses or credential values. Keep production hostnames and secrets in your hosting dashboards.

NikaBot uses three separately deployed parts:

- **Website:** the public React application, hosted as the existing Render Web Service.
- **API:** a Cloudflare Worker that handles Discord OAuth, sessions, dashboard requests and status.
- **Discord bot:** a separate, private Render Web Service.

Do not create a second website service for this repository.

## 1. Website on Render

Use the existing website Web Service connected to this repository.

**Build command**

```sh
npm install --include=dev && npm run build
```

**Start command**

```sh
npm run preview --workspace @nikabot/web -- --host 0.0.0.0 --port $PORT
```

Set the following environment variable on the website service:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | Your Cloudflare Worker base URL |

Vite reads `VITE_API_URL` during the build. Rebuild the website after changing it.

Only public configuration belongs in a `VITE_` variable. Never put Discord secrets, session secrets or private bot service tokens in website configuration.

## 2. Cloudflare Worker

The Worker source and Wrangler configuration are in `workers/api`.

Deploy using the existing Worker configuration:

```sh
npx wrangler deploy --config workers/api/wrangler.toml
```

Configure these environment values in the Worker:

| Name | Type | Purpose |
| --- | --- | --- |
| `APP_ORIGIN` | Variable | Exact public website origin |
| `DISCORD_CLIENT_ID` | Variable | Discord application ID |
| `DISCORD_REDIRECT_URI` | Variable | Registered OAuth callback URL |
| `BOT_SETTINGS_URL` | Variable | Private bot service base URL |
| `DISCORD_CLIENT_SECRET` | Secret | Discord OAuth client secret |
| `SESSION_SECRET` | Secret | Long, random session-signing/encryption secret |
| `BOT_SETTINGS_TOKEN` | Secret | Shared with the private bot service |
| `STATUS_INGEST_TOKEN` | Secret | Shared with the private bot service |

The Worker also requires these bindings:

- `DB`: the D1 database.
- `STATUS_KV`: the namespace used for the latest bot heartbeat.

Keep binding names and resource IDs in `workers/api/wrangler.toml` aligned with the resources attached to the deployed Worker.

## 3. Discord OAuth configuration

In the Discord Developer Portal, register the Worker callback URL:

```text
https://YOUR_WORKER_HOST/auth/callback
```

Replace the example host with the Worker hostname configured for your deployment. The registered Discord redirect URL must exactly match the Worker `DISCORD_REDIRECT_URI`.

Set `APP_ORIGIN` to the website origin, without a path or trailing slash.

The OAuth flow requests the scopes required to identify the user and list their Discord servers. Server-specific operations must still be authorized by the API.

## 4. Private bot service

Set the following environment variables on the private bot service:

| Variable | Value |
| --- | --- |
| `NIKA_DASHBOARD_API_TOKEN` | Same secret value as Worker `BOT_SETTINGS_TOKEN` |
| `STATUS_API_URL` | Your Worker heartbeat-ingest endpoint |
| `STATUS_INGEST_TOKEN` | Same secret value as Worker `STATUS_INGEST_TOKEN` |

Keep the private bot hostname and all tokens in your hosting dashboard. Do not add them to public source files, issue reports or screenshots.

Deploy the bot after changing its environment. It should send authenticated heartbeats to the Worker.

## 5. Verify the deployment

Use the hostnames configured in your own dashboards:

1. Check the Worker health endpoint.
2. Check the Worker status endpoint and confirm it reports the expected services and a recent heartbeat.
3. Open the website status page and confirm it can load the status response.
4. Open the website dashboard and sign in with Discord.
5. Confirm manageable servers load and the bot is detected where it has been added.
6. Open a server and save a setting supported by the current dashboard API.

A successful health response does not prove OAuth, server settings or heartbeat delivery is working. Verify each path independently.

## Troubleshooting

### Status works at the API host but not on the website

Check that the website's `VITE_API_URL` is correct and that the website was rebuilt after the variable was set. Confirm the Worker `APP_ORIGIN` matches the website origin exactly.

### Discord sign-in is rejected

Check the Discord application ID and client secret in the Worker. Confirm the registered redirect URL and `DISCORD_REDIRECT_URI` are identical, then redeploy the Worker.

### Dashboard cannot load server settings

Confirm the private bot service is reachable from the Worker and that `BOT_SETTINGS_TOKEN` matches `NIKA_DASHBOARD_API_TOKEN`. The bot must be online and the Discord account must have the required server permissions.

### Bot status is unknown

Check that the bot service has the correct heartbeat endpoint and that its `STATUS_INGEST_TOKEN` matches the Worker secret. Confirm the Worker has the `STATUS_KV` binding and `STATUS_INGEST_TOKEN` secret configured.
