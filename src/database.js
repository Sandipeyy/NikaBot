const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

function openDatabase(filename = "./data/nikabot.sqlite") {
  const absolutePath = path.resolve(filename);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });

  const db = new Database(absolutePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS message_activity (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      message_count INTEGER NOT NULL DEFAULT 0,
      last_message_at TEXT NOT NULL,
      PRIMARY KEY (guild_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS daily_activity (
      guild_id TEXT NOT NULL,
      day_utc TEXT NOT NULL,
      message_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (guild_id, day_utc)
    );

    CREATE TABLE IF NOT EXISTS user_daily_activity (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      day_utc TEXT NOT NULL,
      message_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (guild_id, user_id, day_utc)
    );

    CREATE INDEX IF NOT EXISTS idx_user_daily_activity_day
      ON user_daily_activity (guild_id, day_utc);

    CREATE TABLE IF NOT EXISTS hourly_activity (
      guild_id TEXT NOT NULL,
      hour_utc INTEGER NOT NULL,
      message_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (guild_id, hour_utc)
    );

    CREATE TABLE IF NOT EXISTS member_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      event_type TEXT NOT NULL CHECK (event_type IN ('join', 'leave')),
      occurred_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_member_events_guild_date
      ON member_events (guild_id, occurred_at);

    CREATE TABLE IF NOT EXISTS appeals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      reviewed_by TEXT,
      reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS lockdown_snapshots (
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      overwrite_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (guild_id, channel_id)
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      message TEXT NOT NULL,
      due_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reminders_due
      ON reminders (due_at);

    CREATE TABLE IF NOT EXISTS suggestions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      message_id TEXT,
      channel_id TEXT,
      reviewed_by TEXT,
      reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS role_backups (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      saved_by TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      PRIMARY KEY (guild_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS role_backup_roles (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role_id TEXT NOT NULL,
      PRIMARY KEY (guild_id, user_id, role_id)
    );

    CREATE TABLE IF NOT EXISTS integration_watches (
      guild_id TEXT NOT NULL,
      platform TEXT NOT NULL CHECK (platform IN ('github', 'youtube', 'twitch')),
      target TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      created_by TEXT NOT NULL,
      last_item_id TEXT,
      created_at TEXT NOT NULL,
      PRIMARY KEY (guild_id, platform, target)
    );

    CREATE INDEX IF NOT EXISTS idx_integration_watches_platform
      ON integration_watches (platform, created_at);

    CREATE TABLE IF NOT EXISTS moderation_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      moderator_id TEXT NOT NULL,
      action TEXT NOT NULL,
      reason TEXT NOT NULL,
      duration TEXT,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
      resolution TEXT,
      closed_by TEXT,
      closed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_moderation_cases_guild_user
      ON moderation_cases (guild_id, user_id, id);

    CREATE TABLE IF NOT EXISTS automations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      message TEXT NOT NULL,
      interval_hours INTEGER NOT NULL CHECK (interval_hours BETWEEN 1 AND 168),
      next_run_at TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_automations_due
      ON automations (enabled, next_run_at);
  `);

  return db;
}

function recordMessage(db, guildId, userId, date) {
  const timestamp = date.toISOString();
  const day = timestamp.slice(0, 10);
  const hour = date.getUTCHours();

  const saveActivity = db.transaction(() => {
    db.prepare(`
      INSERT INTO message_activity (
        guild_id, user_id, message_count, last_message_at
      )
      VALUES (?, ?, 1, ?)
      ON CONFLICT (guild_id, user_id) DO UPDATE SET
        message_count = message_count + 1,
        last_message_at = excluded.last_message_at
    `).run(guildId, userId, timestamp);

    db.prepare(`
      INSERT INTO daily_activity (guild_id, day_utc, message_count)
      VALUES (?, ?, 1)
      ON CONFLICT (guild_id, day_utc) DO UPDATE SET
        message_count = message_count + 1
    `).run(guildId, day);

    db.prepare(`
      INSERT INTO hourly_activity (guild_id, hour_utc, message_count)
      VALUES (?, ?, 1)
      ON CONFLICT (guild_id, hour_utc) DO UPDATE SET
        message_count = message_count + 1
    `).run(guildId, hour);

    db.prepare(`
      INSERT INTO user_daily_activity (guild_id, user_id, day_utc, message_count)
      VALUES (?, ?, ?, 1)
      ON CONFLICT (guild_id, user_id, day_utc) DO UPDATE SET
        message_count = message_count + 1
    `).run(guildId, userId, day);
  });

  saveActivity();
}

function recordMemberEvent(db, guildId, userId, eventType, date) {
  db.prepare(`
    INSERT INTO member_events (guild_id, user_id, event_type, occurred_at)
    VALUES (?, ?, ?, ?)
  `).run(guildId, userId, eventType, date.toISOString());
}

module.exports = {
  openDatabase,
  recordMessage,
  recordMemberEvent,
};
