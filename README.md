# NikaBot

NikaBot is a multi-purpose Discord bot with a companion website for exploring commands, checking service status, and configuring supported server settings.

**Website:** https://nika.is-a.bot  
**Discord invite:** [Add NikaBot to a server](https://discord.com/oauth2/authorize?client_id=1441359634634899599)  
**Source code:** [Sandipeyy/NikaBot](https://github.com/Sandipeyy/NikaBot)

The website is built with React, TypeScript, and Vite. Its API runs independently on Cloudflare Workers, while the Discord bot runs as a separate private service.

## What you can do

- **Explore commands** — browse the command catalogue, categories, usage details, and descriptions.
- **Check service status** — view the API state and the latest available bot heartbeat.
- **Configure a server** — sign in with Discord and manage the settings currently supported by the dashboard and bot service.
- **Read project updates** — follow website and product changes in the changelog.
- **Get help** — use the support guidance and contact options.
- **Review policies** — read the privacy policy and terms of use.

Dashboard settings are limited to capabilities implemented by the connected bot service. The dashboard does not replace in-server commands for setup flows that are not exposed as dashboard controls.

## Project structure

```text
.
├── apps/
│   └── web/
│       ├── public/              # Public assets, icons, and robots.txt
│       └── src/
│           ├── app/             # Website pages and command catalogue
│           ├── components/      # Shared layout and routing components
│           ├── hooks/           # Shared client-side hooks
│           ├── lib/             # API client and application utilities
│           └── styles/          # Design tokens and page styles
├── packages/
│   └── shared/                  # Shared TypeScript definitions
├── workers/
│   └── api/
│       ├── migrations/          # Cloudflare D1 migrations
│       ├── src/                 # Worker routes and API logic
│       └── wrangler.toml        # Worker configuration
├── docs/
│   ├── ARCHITECTURE.md          # Service boundaries and data flow
│   ├── deployment.md            # Hosting and environment configuration
│   └── qa.md                    # Release verification checklist
├── .github/workflows/           # Continuous integration
├── server.mjs                   # Website server and API/OAuth proxy
├── render.yaml                  # Render service configuration
└── package.json                 # Workspace scripts and dependencies
```

The Discord bot implementation is maintained separately from this public website repository.

## Technology

| Area | Technology |
| --- | --- |
| Website | React 18, TypeScript, Vite |
| Icons | Lucide |
| Package management | npm workspaces |
| Website hosting | Render Web Service |
| Website server | Node.js |
| API and OAuth | Cloudflare Workers |
| Database | Cloudflare D1 |
| Latest bot heartbeat | Cloudflare KV |
| Authentication | Discord OAuth2 |
| Automation | GitHub Actions |

## Local development

### Requirements

- Node.js 22 or later
- npm

### Install and run

```sh
git clone https://github.com/Sandipeyy/NikaBot.git
cd NikaBot
npm install
npm run dev
```

The development command starts the website workspace. Set `VITE_API_URL` in the web app's local environment file to the base URL of the API you intend to use.

### Available scripts

Run these commands from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the website development server |
| `npm run typecheck` | Type-check the website and API workspaces |
| `npm run build` | Build the production website |
| `npm run preview` | Run Vite's local preview server |

To test the same Node server used by the hosted website after building:

```sh
npm run build
node server.mjs
```

The server listens on the port supplied by the hosting environment, or port `3000` when run locally.

## Services and configuration

NikaBot is split into independently deployed services:

| Service | Responsibility |
| --- | --- |
| Website | Public pages, command directory, dashboard interface |
| Cloudflare Worker | Discord OAuth, sessions, authorization, dashboard API, and status endpoint |
| Cloudflare D1 | OAuth state and dashboard session records |
| Cloudflare KV | Latest authenticated bot heartbeat |
| Private Discord bot | Discord events, commands, and bot-side settings |

### Website environment

Configure this public build-time variable for the website:

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the Cloudflare Worker API |

The website server proxies API and Discord authentication requests. Keep the API base URL in the hosting environment; do not hard-code private service addresses in source files.

### Cloudflare Worker environment

Configure these values in the Worker environment:

| Name | Purpose |
| --- | --- |
| `APP_ORIGIN` | Public website origin |
| `DISCORD_CLIENT_ID` | Discord application ID |
| `DISCORD_REDIRECT_URI` | Registered Discord OAuth callback URL |
| `BOT_SETTINGS_URL` | Private bot service base URL |

Configure the following as Worker secrets:

| Secret | Purpose |
| --- | --- |
| `DISCORD_CLIENT_SECRET` | Discord OAuth client secret |
| `SESSION_SECRET` | Protects session and token data |
| `BOT_SETTINGS_TOKEN` | Authenticates Worker-to-bot settings requests |
| `STATUS_INGEST_TOKEN` | Authenticates bot heartbeat requests |

The Worker also requires a D1 binding named `DB` and a KV binding named `STATUS_KV`. Keep the binding names aligned with the Worker configuration.

### Private bot service environment

The private bot service uses the matching settings and heartbeat credentials:

| Variable | Purpose |
| --- | --- |
| `NIKA_DASHBOARD_API_TOKEN` | Must match the Worker `BOT_SETTINGS_TOKEN` |
| `STATUS_API_URL` | Worker heartbeat-ingest endpoint |
| `STATUS_INGEST_TOKEN` | Must match the Worker heartbeat secret |

Keep all secret values and private service hostnames in the relevant hosting dashboards. Never commit them to this repository or expose them through browser-side `VITE_` variables.

## Deployment

The website is deployed as the existing Render Web Service. The repository's Render configuration builds the Vite application and starts `server.mjs`:

```sh
npm install --include=dev && npm run build
node server.mjs
```

The API is deployed separately as a Cloudflare Worker. The private Discord bot is also deployed independently.

Do not create a second website service for this repository. For deployment variables, Cloudflare bindings, Discord OAuth configuration, and verification steps, see [docs/deployment.md](docs/deployment.md). Keep actual production hostnames and secret values in private hosting configuration.

## Status reporting

The status page distinguishes API availability from the latest bot heartbeat. A missing, invalid, or stale heartbeat is shown as unknown rather than being treated as proof that the bot is online.

The current implementation reports the latest available state. It does not provide historical uptime percentages, latency graphs, or an incident timeline.

## Search engine information

The website includes page metadata, canonical URLs, social sharing metadata, structured data, a `robots.txt` file, and an XML sitemap. Search engines decide independently when and how pages are indexed; these files do not guarantee rankings or immediate indexing.

## Security

- Never commit `.env`, `.dev.vars`, API tokens, Discord credentials, or session secrets.
- Do not put private credentials in browser-visible variables or frontend source.
- Treat browser input and server identifiers as untrusted.
- Enforce Discord membership and permission checks in the API for server-specific operations.
- Keep private bot service endpoints and credentials out of public documentation.
- If a credential is exposed, replace it in the relevant service configuration.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — service responsibilities, authentication, and authorization.
- [Deployment](docs/deployment.md) — hosting configuration and deployment checks.
- [QA checklist](docs/qa.md) — checks to perform before a release.

## Contributing

Before changing a feature, inspect its existing page, API route, shared types, and connected bot capability. Keep changes focused, preserve service contracts, and update documentation when behaviour or configuration changes.

Only document commands and settings that are implemented.

## License

NikaBot is distributed under the [MIT License](LICENSE).
