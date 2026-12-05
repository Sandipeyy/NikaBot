# NikaBot Website

The public website for **NikaBot**, a Discord bot with music, moderation, community and server-management features.

This repository contains the website and its public-facing backend only. The Discord bot implementation is maintained separately in a private repository.

## Project principles

- Keep the bot's implementation private.
- Never publish bot tokens, OAuth client secrets, signing keys, database credentials or other private configuration.
- Keep public documentation provider-neutral. Internal integration and infrastructure names do not belong in this repository or on the website.
- Treat the dashboard as a real control panel: every setting must be backed by an authenticated, permission-checked backend operation.
- Prefer accessible, responsive interfaces and restrained motion.
- Do not display fabricated uptime, service health, server counts or other live metrics.

## Repository layout

```text
apps/
  web/                 React + TypeScript website
    public/
    src/
      app/              Application shell and routing
      components/       Shared interface components
      layouts/          Page layouts
      pages/            Public website pages
      styles/           Global styles and design tokens
workers/
  api/                  Server-side API worker
    src/
packages/
  shared/               Shared public types and contracts
docs/                   Architecture and development notes
```

## Website sections

The planned public routes are:

| Route | Purpose |
| --- | --- |
| `/` | Product homepage |
| `/dashboard` | Discord sign-in and server dashboard |
| `/commands` | Searchable command directory |
| `/status` | Service health and incident history |
| `/changelog` | Product updates |
| `/support` | Help and community links |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |

Dashboard configuration will be introduced incrementally. A control must not appear functional until its backend integration and authorization checks exist.

## Technology

- React and TypeScript for the website.
- Vite for local development and production builds.
- Cloudflare Pages for the static website.
- Cloudflare Workers for authenticated server-side API routes.
- Cloudflare D1 is the planned persistence layer for sessions, configuration metadata and status history.

The first milestone establishes the application foundation. Authentication, database migrations and live bot integration are intentionally introduced in later milestones.

## Development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

The website is served by Vite at the local address printed in the terminal.

Create a production build:

```bash
npm run build
npm run preview
```

Build output is written to `apps/web/dist`.

## Environment configuration

The frontend must not contain secrets. Public build-time variables, if added later, must use the `VITE_` prefix only for values that are safe to expose to every visitor.

Private credentials belong in the backend runtime's secret store. Do not commit real `.env` files or credentials. An `.env.example` may document variable names and safe placeholders only.

## Security requirements

- Complete Discord OAuth on the server; never ship the client secret to the browser.
- Use secure, HTTP-only, same-site session cookies.
- Verify the signed-in user's permission to manage a server on every dashboard read and write.
- Validate all request bodies and enforce size limits.
- Apply CSRF protection to state-changing authenticated requests.
- Rate-limit authentication and sensitive API routes.
- Keep operational logs free of tokens, authorization headers and session contents.
- Treat bot status as unavailable until a trusted heartbeat is received.
- Never trust a server ID or permission claim supplied only by the browser.

## Public/private boundary

This repository is public and is limited to website code, public documentation, safe shared contracts and the website API. The private bot repository remains the source of truth for command execution and bot internals. Communication between the bot and website backend will use authenticated, narrowly scoped server-to-server requests.

Do not copy bot command implementations, private configuration, provider-specific implementation details or credentials into this repository.

## Roadmap

1. Foundation — project structure, responsive shell, design system and API skeleton.
2. Homepage — product introduction and feature presentation.
3. Commands — searchable command reference.
4. Status — trusted heartbeat, service health and incident history.
5. Authentication — Discord OAuth and secure server selection.
6. Dashboard — real server settings connected to the private bot.
7. Release polish — accessibility, security review, mobile QA and deployment.

## Deployment

Deployment configuration will be finalized after the custom domain and Cloudflare account settings are confirmed. Do not deploy this starter as a production dashboard: authentication and live integrations are not implemented yet.

## License

The website source is intended to be open source. A repository license will be selected and added before the first public release.
