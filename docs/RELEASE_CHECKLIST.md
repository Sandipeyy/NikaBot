# NikaBot release checklist

Use this checklist for each deployment or release. Automated checks are necessary, but they do not prove that Discord interactions, permissions, music playback or OAuth work on a live host.

## 1. Before deployment

- [ ] Use Node.js 22.
- [ ] Install dependencies with `npm install`.
- [ ] Copy `.env.example` to `.env` and configure the host environment.
- [ ] Set `BOT_TOKEN` and `CLIENT_ID`.
- [ ] In production, set a stable `SESSION_SECRET` with at least 32 characters.
- [ ] Set `CLIENT_SECRET` and `BASE_URL` if dashboard OAuth is enabled.
- [ ] Add the exact `BASE_URL/callback` URL to the Discord application's OAuth2 redirect URLs.
- [ ] Configure a persistent disk and set `DATABASE_PATH` to its absolute database path.
- [ ] If using remote backups, configure a private `BACKUP_CHANNEL_ID` and keep the channel restricted.
- [ ] Confirm the bot has the required intents and server permissions.

## 2. Automated checks

Run:

```bash
npm install
npm test
```

The test suite covers startup configuration validation, command registry rules, Bagh-Chal engine rules, dashboard request security and JavaScript syntax. It does not perform a live Discord login, OAuth exchange, music playback or database restore against production services.

## 3. Private-server smoke test

- [ ] Start the bot and confirm it logs in without startup errors.
- [ ] Confirm slash commands register and `Nika help` responds.
- [ ] Test welcome and goodbye messages in a test channel.
- [ ] Test one moderation command with a test account and verify the mod-log.
- [ ] Test automod and the dashboard's server settings.
- [ ] Test economy, profile and leveling commands.
- [ ] Play a complete Bagh-Chal game against the bot; then test a PvP game with a second account.
- [ ] Test music only if the configured source and required external services are available.
- [ ] Sign in to the dashboard with Discord and confirm server permissions are enforced.
- [ ] Confirm the public status page and health checks report the expected state.
- [ ] Trigger a backup, then test restore using a separate copy of the database.

## 4. Release decision

- [ ] Review the GitHub Actions run for the exact commit being released.
- [ ] Review the changelog and release notes.
- [ ] Confirm no secrets, database files or generated runtime files are included.
- [ ] Deploy one instance only for a given bot token and SQLite database.
- [ ] Monitor logs, Discord gateway status and backup results after deployment.

Do not describe a release as production-verified until the private-server smoke test and restore test have actually been completed.
