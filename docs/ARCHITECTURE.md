# Architecture

## Trust boundaries

The browser is an untrusted client. It may render public content and request dashboard operations, but it never receives bot credentials or privileged service secrets.

The website API is the authorization boundary. It owns OAuth callbacks, session issuance, permission checks, input validation, rate limits and server-side communication with the private bot service.

The private bot remains responsible for Discord command execution and bot-side behavior. Any future server-to-server contract must be authenticated, narrowly scoped, versioned and documented without exposing internal implementation details.

## Initial deployment shape

- Static React application: Cloudflare Pages.
- Server-side endpoints: Cloudflare Worker.
- Persistent website data: planned Cloudflare D1 database.
- Bot-to-website updates: authenticated server-to-server heartbeat and configuration contract, to be designed before implementation.

## Dashboard authorization

For every server-specific operation:
1. Validate the active session.
2. Fetch or validate the user's current Discord server membership and permissions.
3. Require the appropriate server-management permission.
4. Validate the requested setting against an explicit allowlist.
5. Apply the change through the trusted backend contract.
6. Record a minimal audit event without credentials or sensitive payloads.

Never authorize based only on client-provided server IDs, role IDs or permission flags.

## Status integrity

The public status page must display unknown or unavailable when no trusted heartbeat exists. A successful website API health check does not prove the Discord bot is online. Bot health and website API health are separate signals.
