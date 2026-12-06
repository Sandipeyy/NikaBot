# Architecture

NikaBot is split into three independently deployed services: the public website, its API and the private Discord bot.

## Production services

| Service | Hosting | Responsibility |
| --- | --- | --- |
| Website | Render Web Service | React application and public pages |
| API | Cloudflare Worker | Discord OAuth, sessions, authorization, dashboard requests and status endpoint |
| Database | Cloudflare D1 | OAuth state and dashboard sessions |
| Status storage | Cloudflare KV | Latest authenticated bot heartbeat |
| Discord bot | Private Render service | Discord events, commands and bot-side configuration |

The website is not deployed as a separate Cloudflare Pages project. It is built from this repository and served by the existing Render Web Service.

## Trust boundaries

The browser is an untrusted client. It renders public content and requests dashboard operations, but it never receives Discord client secrets, session secrets or privileged bot service tokens.

The Cloudflare Worker is the authorization boundary. It owns OAuth callbacks, session issuance, Discord permission checks, input validation and server-side communication with the private bot service.

The private bot remains responsible for Discord command execution and bot-side behaviour. The website does not directly connect to the bot's internal runtime or audio service.

## Discord authentication

1. The browser starts sign-in at the Worker `/auth/discord` route.
2. The Worker creates a short-lived OAuth state and PKCE verifier, then redirects to Discord.
3. Discord returns to the Worker `/auth/callback` route.
4. The Worker validates the state, exchanges the authorization code and requests the user's Discord profile.
5. The Worker stores an encrypted access token and issues a secure, HttpOnly session cookie.
6. The dashboard uses the session to request the user's manageable servers and supported settings.

The website requests the `identify` and `guilds` OAuth scopes. Discord membership and permissions are checked server-side.

## Dashboard authorization

For every server-specific settings operation, the Worker:

1. Validates the active session.
2. Fetches the user's current Discord server membership and permissions.
3. Requires ownership, Administrator or Manage Server permission.
4. Validates the requested server and payload.
5. Calls the private bot service using the server-to-server token.
6. Returns the bot service response to the dashboard.

Never authorize an operation based only on client-provided server IDs, role IDs or permission flags. Keep the bot service token out of browser code.

The dashboard currently exposes the settings implemented by the private bot service. Adding a new control requires a matching bot-side capability and an authenticated API contract; a frontend control alone does not implement the feature.

## Status integrity

The private bot sends an authenticated heartbeat to the Worker. The Worker stores the latest heartbeat in KV with an expiry. The public `/status` route reports the API separately from the bot heartbeat.

A missing, invalid or stale heartbeat is reported as unknown. An API health response does not prove that the Discord bot is connected. Historical uptime and incident reporting require a separate persistent monitoring implementation.

## Data and secrets

D1 stores OAuth state and dashboard session records. The stored Discord access token is encrypted before persistence. KV stores the latest heartbeat and the server identifiers included by the bot.

Discord client secrets, session secrets and bot-to-API tokens belong in server-side environment configuration or secret storage. They must never be committed or exposed through `VITE_` variables.
