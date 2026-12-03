# Deployment guide

This guide covers a single-process NikaBot V2 deployment with a persistent SQLite database and optional web dashboard.

## Render

### 1. Choose the service type

- Use a **Web Service** if you want the dashboard to be reachable. Configure the health check path as `/health`.
- A **Background Worker** can run the Discord bot without exposing an HTTP dashboard. Do not expect a public dashboard URL from a worker.

The bot and dashboard run in the same Node.js process. Do not start a second copy of the bot against the same SQLite database.

### 2. Build and start

Use these settings:

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Build command | `npm install` |
| Start command | `npm start` |
| Health check path | `/health` (Web Service only) |
| Node version | 22.x |

### 3. Persistent database

Attach a persistent disk to the service and mount it at:

```text
/var/data
```

Set this environment variable:

```env
DATABASE_PATH=/var/data/nikabot.sqlite
```

Without persistent storage, a redeploy or instance replacement can remove the local SQLite database. Keep the SQLite database on one persistent disk and run one bot instance unless the application is redesigned for multiple processes.

### 4. Environment variables

Set these in the host dashboard. Do not commit real values to GitHub.

| Variable | Value |
| --- | --- |
| `BOT_TOKEN` | Discord bot token |
| `CLIENT_ID` | Discord application ID |
| `PREFIX` | `nika` (optional) |
| `ENABLE_PREFIX_COMMANDS` | `true` or `false` |
| `DATABASE_PATH` | `/var/data/nikabot.sqlite` |
| `NODE_ENV` | `production` |
| `DASHBOARD_TOKEN` | Long random secret, at least 32 characters |
| `PORT` | Supplied by Render; do not hardcode it |

If you do not need the dashboard, leave `DASHBOARD_TOKEN` and the dashboard port unset. The bot can run without the web dashboard.

### 5. Health check

After deployment, the host should be able to request:

```http
GET /health
```

A successful response is a small JSON object with `ok: true`. Dashboard data endpoints remain protected by the bearer token.

## Database backups

Run this command from the project directory when the service is stopped or from a controlled environment with access to the persistent database:

```bash
npm run backup
```

The script uses SQLite's online backup API and writes a timestamped copy to `./backups` by default. Set `BACKUP_DIR` to choose another destination.

For a production service, make sure the destination is durable and separate from the service's ephemeral filesystem. Download or copy backups to storage outside the running instance on a regular schedule. The backup command is manual; it does not create scheduled backups automatically.

## Restore

1. Stop the bot so the database is not being written.
2. Keep a copy of the current database before replacing anything.
3. Copy the chosen backup to the configured `DATABASE_PATH`.
4. Confirm file ownership and permissions allow the Node process to read and write the database.
5. Start the service and check its logs and `/health` endpoint.

Do not restore a backup over a live database. Keep multiple dated backups and verify that a backup can be opened before relying on it.

## Production checklist

- [ ] Discord token and dashboard token are configured as host secrets.
- [ ] Required Discord intents are enabled.
- [ ] Bot role and channel permissions are reviewed.
- [ ] Persistent disk is mounted and `DATABASE_PATH` points to it.
- [ ] Dashboard is only exposed through HTTPS.
- [ ] Health check succeeds.
- [ ] A database backup has been created and stored outside the service.
- [ ] Only one bot process is using the SQLite database.
