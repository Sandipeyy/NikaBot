# NikaBot

NikaBot is a Discord bot with a companion website for its command reference, live service status and server settings.

The website is built with React, TypeScript and Vite. Its API runs on Cloudflare Workers, while the Discord bot runs as a separate private service.

**Website:** https://nika.is-a.bot

## Website

- **Home** — an overview of NikaBot and its main features.
- **Commands** — searchable command reference with categories and usage details.
- **Status** — live bot and API status based on the latest available heartbeat.
- **Blog** — development notes, technical explanations and practical dashboard guides.
- **Dashboard** — Discord sign-in and configuration for servers the signed-in user can manage.
- **Support** — troubleshooting guidance and issue reporting.
- **Credits** — project maintainer, infrastructure and open-source tools.
- **Privacy** and **Terms** — information about data handling and acceptable use.

The dashboard currently exposes only settings supported by the existing bot service: an additional text-command prefix, welcome and goodbye messages, automatic member role, and verification channel and role configuration. The dashboard does not replace the in-server `/verify_setup` command for posting a verification panel.

## Project structure

```text
.
├── apps/
│   └── web/                 # React website
│       ├── public/      # Logo and favicon
│       └── src/
│           ├── app/         # Pages and command catalogue
│           ├── components/  # Router, site header/footer and shared pieces
│           ├── hooks/       # Shared data hooks (service status)
│           ├── lib/         # API base URL
│           └── styles/      # Design tokens, base, layout, components, pages
├── packages/
│   └── shared/              # Shared TypeScript definitions
├── workers/
│   └── api/                 # Cloudflare Worker API and D1 migrations
├── docs/
│   ├── ARCHITECTURE.md
│   ├── deployment.md
│   └── qa.md
├── .github/workflows/       # CI checks
├── package.json
└── render.yaml
```

## Technology

| Area | Technology |
| --- | --- |
| Website | React 18, TypeScript, Vite |
| Icons | Lucide |
| Website hosting | Render Web Service |
| API | Cloudflare Workers |
| Persistent API data | Cloudflare D1 |
| Latest bot heartbeat | Cloudflare KV |
| Authentication | Discord OAuth2 |
| Bot hosting | Private Render service |

## Local development

Use Node.js 20 or later and npm.

```sh
git clone https://github.com/Sandipeyy/NikaBot.git
cd NikaBot
npm install
cp apps/web/.env.example apps/web/.env
npm run dev
```

Set `VITE_API_URL` in `apps/web/.env` to the base URL of your development or deployed API. Keep deployment hostnames in your hosting dashboard rather than publishing private service addresses in this repository.

Public pages can be explored without a local bot process. Discord sign-in, dashboard data and live status require a reachable API with the required bindings and environment configured.

## Build and checks

```sh
npm run typecheck
npm run build
```

The root type-check script checks both the website and API workspaces. The website build runs TypeScript project checks before creating the Vite production bundle.

GitHub Actions runs dependency installation, type-checking and the website build for pushes and pull requests targeting `main`.

## Deployment

The production services are deployed independently. The website uses the existing Render Web Service; do not create a second website service for this repository.

| Service | Hosting | Responsibility |
| --- | --- | --- |
| Website | Render Web Service | Serves the built Vite application |
| API | Cloudflare Worker | OAuth, sessions, dashboard API and public status endpoint |
| Database | Cloudflare D1 | OAuth state and dashboard sessions |
| Status storage | Cloudflare KV | Latest authenticated bot heartbeat |
| Discord bot | Private service | Discord events, commands and bot-side settings |

The Render service uses the repository root, installs workspace dependencies, builds the website and starts the Vite preview server. Its public build-time variable is `VITE_API_URL`.

For environment names, Cloudflare bindings, Discord redirect configuration and deployment checks, see [Deployment](docs/deployment.md). Keep actual hostnames and secret values in private hosting configuration.

## Environment variables

### Website

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Base URL of the Cloudflare Worker API |

Only public configuration belongs in a `VITE_` variable. Never put Discord client secrets, session secrets or bot-to-API tokens in browser-visible configuration.

### Cloudflare Worker

Configure these values in the Worker environment. Secret values belong in Cloudflare secrets, not in source control.

| Name | Purpose |
| --- | --- |
| `APP_ORIGIN` | Exact public website origin |
| `DISCORD_CLIENT_ID` | Discord application ID |
| `DISCORD_CLIENT_SECRET` | Discord OAuth client secret |
| `DISCORD_REDIRECT_URI` | Registered Discord OAuth callback URL |
| `SESSION_SECRET` | Protects dashboard sessions and stored credentials |
| `BOT_SETTINGS_URL` | Private bot service base URL |
| `BOT_SETTINGS_TOKEN` | Authenticates API requests to the bot service |
| `STATUS_INGEST_TOKEN` | Authenticates bot heartbeat requests |

The Worker also requires a D1 binding named `DB` and a KV binding named `STATUS_KV`. Keep binding names aligned with `workers/api/wrangler.toml`.

### Private bot service

The private bot service needs the matching dashboard API token and heartbeat configuration. Keep these values in the private service environment. Never commit or share them in an issue.

## Security

- Never commit `.env`, `.dev.vars`, Discord credentials, session secrets or service tokens.
- Do not expose private bot credentials to browser code.
- Treat browser-supplied server IDs and settings as untrusted input.
- Keep the Discord Developer Portal redirect URL identical to the Worker `DISCORD_REDIRECT_URI`.
- Server-specific operations must be authorized by the API, not by client-provided permission flags.
- Rotate credentials immediately if they are accidentally exposed.

## Status reporting

The status page reports the API's health and the most recent trusted bot heartbeat. A missing or stale heartbeat is shown as unknown. Historical uptime percentages, latency graphs and incident timelines are not implemented and are not presented as collected data.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — service boundaries and authorization responsibilities.
- [Deployment](docs/deployment.md) — Render, Cloudflare and Discord configuration.
- [QA checklist](docs/qa.md) — release checks for the website and connected services.

## Contributing

Check the existing page, API route and shared types before changing a feature. Keep changes focused, preserve service contracts and update the documentation when configuration or behaviour changes.

Do not document a command or dashboard option as available unless it is implemented.

## License

The project is distributed under the MIT License. See [LICENSE](LICENSE).
