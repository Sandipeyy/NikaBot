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

The status endpoint uses a Cloudflare KV namespace named `STATUS_KV`. Add its namespace ID to the Worker configuration and set `STATUS_INGEST_TOKEN` as a Worker secret. The private bot uses the same token to send its heartbeat.

Keep bot credentials and integration settings in the private bot environment, not in this repository.
