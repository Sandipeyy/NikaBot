# NikaBot

The website for NikaBot, a Discord bot for music, moderation and community tools.

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Build with `npm run build`.

## Deployment

The website runs as a Render Static Site. The API runs separately on Cloudflare Workers, while the bot stays in its private repository.

See [deployment notes](docs/deployment.md) for environment variables, Discord OAuth and service setup. Keep credentials and shared tokens out of this repository.

## Project layout

- `apps/web` — website
- `workers/api` — API
- `packages/shared` — shared types
- `docs` — project notes
