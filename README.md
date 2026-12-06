# NikaBot

NikaBot is a Discord bot project with a companion website for its public information, command reference, service status and server settings.

The website is built with React, TypeScript and Vite. Its API runs separately as a Cloudflare Worker, while the Discord bot runs as a private service.

**Website:** https://nika.is-a.bot

## What is included

### Public website
- Home page with an overview of NikaBot.
- Command directory sourced from the project's command catalogue.
- Service status page for the bot heartbeat and website API.
- Discord sign-in entry point for server administrators.

### Dashboard
After signing in with Discord, eligible server owners and members with the required server permissions can view manageable servers and configure the settings currently exposed by the API:

- Additional text-command prefix.
- Welcome messages and their channel, title, colour and image.
- Goodbye messages and their channel, title, colour and image.
- Automatic member role.
- Verification channel and role configuration.

The dashboard only exposes settings supported by the current backend. A setting appearing in a future design does not mean its bot-side behavior is already available.

### Service status
The status endpoint reports the latest trusted bot heartbeat and the website API state. Historical uptime reports, latency graphs and incident timelines require a separate monitoring-history implementation; they are not represented as collected data yet.

## Project layout

\`\`\`text
.
├── apps/
│   └── web/                 # React website
│       └── src/
│           ├── app/         # Pages and command catalogue
│           └── styles/      # Global styles and design tokens
├── packages/
│   └── shared/              # Shared TypeScript definitions
├── workers/
│   └── api/                 # Cloudflare Worker API and D1 migrations
├── docs/
│   ├── ARCHITECTURE.md
│   └── deployment.md
├── package.json
└── render.yaml
\`\`\`

## Technology

| Area | Technology |
| --- | --- |
| Website | React 18, TypeScript, Vite |
| Icons | Lucide |
| Website hosting | Render Web Service |
| API | Cloudflare Workers |
| Persistent API data | Cloudflare D1 |
| Status heartbeat storage | Cloudflare KV |
| Authentication | Discord OAuth2 |

## Local development

Use Node.js 20 or later and npm.

1. Clone the repository.
2. Install the workspace dependencies.
3. Create the website environment file.
4. Start the development server.

\`\`\`sh
git clone https://github.com/Sandipeyy/NikaBot.git
cd NikaBot
npm install
cp apps/web/.env.example apps/web/.env
npm run dev
\`\`\`

Set \`VITE_API_URL\` in \`apps/web/.env\` to the URL of your development or deployed API:

\`\`\`env
VITE_API_URL=https://nikabot-api.977senpai.workers.dev
\`\`\`

The website can be explored without a local bot process, but dashboard authentication and live service data require a reachable API and correctly configured Discord OAuth.

## Build and checks

Build the website:

\`\`\`sh
npm run build
\`\`\`

Run the website type check:

\`\`\`sh
npm run typecheck --workspace @nikabot/web
\`\`\`

The root \`typecheck\` script also checks the API workspace and therefore requires its dependencies to be installed.

## Deployment overview

The production services are deployed independently:

| Service | Hosting | Responsibility |
| --- | --- | --- |
| Website | Render Web Service | Serves the built Vite application |
| API | Cloudflare Worker | OAuth, sessions, dashboard API and public status endpoint |
| Database | Cloudflare D1 | OAuth state and dashboard sessions |
| Status storage | Cloudflare KV | Latest bot heartbeat |
| Discord bot | Private Render service | Discord events, commands and bot-side settings |

The website uses the existing Render Web Service and Vite preview server. It is not a separate Render Static Site.

For the complete environment setup, deployment commands, Discord redirect URI and Cloudflare bindings, see [Deployment](docs/deployment.md).

## Environment variables

### Website

| Variable | Required | Description |
| --- | --- | --- |
| \`VITE_API_URL\` | Yes | Public base URL of the Cloudflare Worker API |

Only public configuration belongs in the website build. Never place Discord client secrets, session secrets or bot-to-API tokens in a \`VITE_\` variable.

### Cloudflare Worker

Configure these in the Worker environment. Secret values belong in Cloudflare secrets, not in source control.

| Name | Purpose |
| --- | --- |
| \`APP_ORIGIN\` | Exact public website origin |
| \`DISCORD_CLIENT_ID\` | Discord application ID |
| \`DISCORD_CLIENT_SECRET\` | Discord OAuth client secret |
| \`DISCORD_REDIRECT_URI\` | Registered Discord OAuth callback URL |
| \`SESSION_SECRET\` | Protects dashboard sessions and stored credentials |
| \`BOT_SETTINGS_URL\` | Private bot service base URL |
| \`BOT_SETTINGS_TOKEN\` | Authenticates API requests to the bot service |
| \`STATUS_INGEST_TOKEN\` | Authenticates bot heartbeat requests |

The Worker also requires the D1 binding named \`DB\` and the KV binding named \`STATUS_KV\`. Keep the binding names consistent with the Worker code and Wrangler configuration.

### Private bot service

The bot service needs the matching dashboard API token and status heartbeat configuration. Keep those values in the private service's environment; do not commit them or paste them into issues.

## Security notes

- Never commit \`.env\`, \`.dev.vars\`, Discord credentials, session secrets or service tokens.
- Do not expose private bot credentials to browser code.
- Treat all browser-supplied server IDs and settings as untrusted input.
- Keep Discord OAuth redirect URLs identical in the Worker configuration and Discord Developer Portal.
- Rotate a credential immediately if it is accidentally exposed.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — trust boundaries and authorization responsibilities.
- [Deployment](docs/deployment.md) — Render, Cloudflare and Discord configuration.

## Contributing

Before changing a feature, check its existing page, API route and shared types. Keep changes focused, preserve established service contracts, and update the documentation when configuration or behavior changes.

Do not document a command or dashboard option as available unless it is implemented and verified.

## License

This repository is licensed under the MIT License. See [LICENSE](LICENSE) if the license file is present in the repository.