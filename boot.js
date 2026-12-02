// Restore the database before loading db.js (which opens SQLite immediately).
require('dotenv').config();

const fs = require('fs');
const dbPath = process.env.DATABASE_PATH || 'bot.db';
const restoreRequired = process.env.BACKUP_RESTORE_REQUIRED === 'true';

(async () => {
  if (!process.env.BOT_TOKEN) {
    throw new Error('BOT_TOKEN is required. Add it to the host environment variables.');
  }

  const databaseExists = fs.existsSync(dbPath);

  if (!databaseExists && restoreRequired && !process.env.BACKUP_CHANNEL_ID) {
    throw new Error(
      'DATABASE_PATH does not exist and BACKUP_RESTORE_REQUIRED=true, but BACKUP_CHANNEL_ID is missing.',
    );
  }

  try {
    const result = await require('./src/core/backup').restore();

    if (
      !databaseExists &&
      restoreRequired &&
      result?.restored !== true
    ) {
      throw new Error(
        `A database restore was required but no backup was restored (${result?.reason || 'unknown reason'}).`,
      );
    }
  } catch (e) {
    // If a remote backup is configured and the local DB is missing, do not
    // silently create a fresh empty database after a failed restore attempt.
    if (restoreRequired || (!databaseExists && process.env.BACKUP_CHANNEL_ID)) throw e;
    console.warn('[backup] restore skipped:', e.message);
  }

  require('./index.js');
})().catch(e => {
  console.error('[boot] startup aborted:', e.message);
  process.exit(1);
});
