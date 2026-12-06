# NikaBot

The website for NikaBot, a Discord bot for music, moderation and community tools.

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Build the website with `npm run build`.

## Deployment

The website is deployed as a Render Static Site. The repository includes a `render.yaml` blueprint. Use the repository root as the service root, `npm install && npm run build` as the build command, and `apps/web/dist` as the publish directory.

Set `VITE_API_URL` in Render to the deployed API URL. This is a public build-time setting, not a secret. `.env.example` shows the local equivalent.

The API currently runs separately on Cloudflare Workers and uses D1 for sign-in sessions and KV for bot status. Configure its database, namespace and secrets in the Worker environment. Set `BOT_SETTINGS_URL` to the bot service URL and add `BOT_SETTINGS_TOKEN` as a Worker secret. Set the matching `NIKA_DASHBOARD_API_TOKEN` in the private bot environment. Keep bot credentials in the private bot environment; never add them here.

## Project layout

- `apps/web` — website
- `workers/api` — API
- `packages/shared` — shared types
- `docs` — project notes
