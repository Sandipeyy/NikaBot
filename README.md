# NikaBot

The website for NikaBot, a Discord bot for music, moderation and community tools.

## Stack

- React, TypeScript and Vite
- Cloudflare Pages
- Cloudflare Workers

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Structure

- `apps/web` — website
- `workers/api` — status API
- `packages/shared` — shared types
- `docs` — project notes

## Deployment

Deploy `apps/web` to Cloudflare Pages and `workers/api` as a Worker. Set `VITE_API_URL` to the deployed Worker URL when building the website.

The API uses Cloudflare D1 for Discord sign-in sessions and Cloudflare KV for bot status. Apply the migration in `workers/api/migrations`, then set the D1 and KV IDs in `workers/api/wrangler.toml`.

Set `APP_ORIGIN`, `DISCORD_CLIENT_ID` and `DISCORD_REDIRECT_URI` in the Worker configuration. Add `DISCORD_CLIENT_SECRET`, `SESSION_SECRET` and `STATUS_INGEST_TOKEN` as Worker secrets. Set `VITE_API_URL` in the Pages build environment.

Keep bot credentials and integration settings in the private bot environment, not in this repository.
