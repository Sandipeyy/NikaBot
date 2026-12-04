// Encrypted SQLite backups stored in a private Discord channel.
// Set DATABASE_PATH to a persistent-disk location when the host supports one.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const Database = require('better-sqlite3');
const { encrypt, decrypt } = require('./security');

const API = 'https://discord.com/api/v10';
const DB = process.env.DATABASE_PATH || 'bot.db';
const NAME = 'bot.db.enc';
const REQUEST_TIMEOUT = 15000;
const state = { inProgress: false, lastSuccessAt: null, lastError: null, lastSize: null, lastResult: 'Not run' };
const chan = () => process.env.BACKUP_CHANNEL_ID;
const H = () => ({ authorization: `Bot ${process.env.BOT_TOKEN}` });

function ensureDbDirectory() {
  fs.mkdirSync(path.dirname(path.resolve(DB)), { recursive: true });
}

async function recent() {
  if (!chan()) throw new Error('BACKUP_CHANNEL_ID is not configured.');
  const r = await fetch(`${API}/channels/${chan()}/messages?limit=50`, { headers: H(), signal: AbortSignal.timeout(REQUEST_TIMEOUT) });
  if (!r.ok) throw new Error(`cannot read the backup channel (HTTP ${r.status})`);
  const messages = await r.json();
  return messages
    .filter(m => m.attachments?.some(a => a.filename === NAME))
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}

async function restore() {
  if (fs.existsSync(DB)) {
    console.log(`[backup] database already exists at ${DB}; restore not needed`);
    return { restored: false, reason: 'database_exists' };
  }
  if (!chan()) {
    console.warn('[backup] no BACKUP_CHANNEL_ID configured; starting without a remote restore');
    return { restored: false, reason: 'backup_not_configured' };
  }

  ensureDbDirectory();
  const messages = await recent();
  const message = messages[0];

  if (!message) {
    console.warn('[backup] no backup found in the configured channel');
    return { restored: false, reason: 'no_backup_found' };
  }

  const attachment = message.attachments.find(a => a.filename === NAME);
  const response = await fetch(attachment.url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT) });
  if (!response.ok) throw new Error(`backup download failed (HTTP ${response.status})`);

  const encrypted = Buffer.from(await response.arrayBuffer());
  if (encrypted.length < 29) throw new Error('backup file is too small to be valid');

  const plain = zlib.gunzipSync(decrypt(encrypted));
  const temp = `${DB}.restore.tmp`;

  try {
    fs.writeFileSync(temp, plain, { flag: 'wx', mode: 0o600 });

    // Validate the restored SQLite file before replacing/creating the live database.
    const checkDb = new Database(temp, { readonly: true, fileMustExist: true });
    try {
      const check = checkDb.pragma('quick_check');
      if (!check.length || check[0].quick_check !== 'ok') {
        throw new Error('SQLite quick_check failed for the downloaded backup');
      }
    } finally {
      checkDb.close();
    }

    fs.renameSync(temp, DB);
  } finally {
    try {
      if (fs.existsSync(temp)) fs.unlinkSync(temp);
    } catch {}
  }

  console.log(`[backup] database restored and verified from ${message.timestamp}`);
  return { restored: true, timestamp: message.timestamp, path: DB };
}

let last = -1;

async function runBackup(db, force = false) {
  if (!chan()) return { skipped: true, reason: 'backup_not_configured' };

  const changes = db.prepare('SELECT total_changes() n').get().n;
  if (!force && changes === last) return { skipped: true, reason: 'unchanged' };

  ensureDbDirectory();
  const tmp = `${DB}.backup.tmp`;

  try {
    await db.backup(tmp);
    const raw = fs.readFileSync(tmp);
    const data = encrypt(zlib.gzipSync(raw));

    const form = new FormData();
    form.append(
      'payload_json',
      JSON.stringify({
        content: `Database backup ${new Date().toISOString()} · ${(data.length / 1024).toFixed(0)} KB (encrypted). Keep this channel private.`,
      }),
    );
    form.append('files[0]', new Blob([data]), NAME);

    const response = await fetch(`${API}/channels/${chan()}/messages`, {
      method: 'POST',
      headers: H(),
      body: form,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });

    if (!response.ok) {
      throw new Error(`upload failed (HTTP ${response.status}) ${(await response.text()).slice(0, 160)}`);
    }

    last = changes;

    // Keep the five newest backups. A cleanup failure must not invalidate the new backup.
    try {
      const oldMessages = (await recent()).slice(5);
      for (const old of oldMessages) {
        await fetch(`${API}/channels/${chan()}/messages/${old.id}`, {
          method: 'DELETE',
          headers: H(),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT),
        }).catch(() => {});
      }
    } catch (e) {
      console.warn('[backup] retention cleanup failed:', e.message);
    }

    console.log(`[backup] encrypted database backup uploaded (${(data.length / 1024).toFixed(0)} KB)`);
    return { uploaded: true, size: data.length };
  } finally {
    try {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    } catch {}
  }
}

async function backup(db, force = false) {
  if (state.inProgress) return { skipped: true, reason: 'already_running' };
  state.inProgress = true;
  state.lastError = null;
  try {
    const result = await runBackup(db, force);
    if (result.uploaded) {
      state.lastSuccessAt = Date.now();
      state.lastSize = result.size;
      state.lastResult = 'Backup uploaded';
    } else {
      state.lastResult = result.reason === 'unchanged' ? 'No database changes' : 'Backups not configured';
    }
    return result;
  } catch (error) {
    state.lastError = String(error.message || error).slice(0, 240);
    state.lastResult = 'Backup failed';
    throw error;
  } finally {
    state.inProgress = false;
  }
}

function status() {
  return {
    configured: Boolean(chan()),
    inProgress: state.inProgress,
    lastSuccessAt: state.lastSuccessAt,
    lastError: state.lastError,
    lastSize: state.lastSize,
    lastResult: state.lastResult,
  };
}

function announce() {
  if (chan()) {
    console.log(`[backup] enabled: encrypted backups every 15 minutes and on shutdown; database=${DB}`);
    if (!process.env.SESSION_SECRET) {
      console.warn(
        '[backup] SESSION_SECRET is not set. Backups use BOT_TOKEN as the encryption-key fallback; keep the same token for recovery or set a stable SESSION_SECRET.',
      );
    }
  } else {
    console.warn(
      `[backup] DISABLED: database is stored at ${DB}. Configure BACKUP_CHANNEL_ID or use a persistent disk to protect data across host replacement.`,
    );
  }
}

module.exports = { restore, backup, announce, status };
