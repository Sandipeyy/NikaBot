ALTER TABLE economy_accounts ADD COLUMN daily_streak INTEGER NOT NULL DEFAULT 0 CHECK (daily_streak >= 0);
CREATE TABLE IF NOT EXISTS progression_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  xp_cooldown_seconds INTEGER NOT NULL DEFAULT 60 CHECK (xp_cooldown_seconds BETWEEN 15 AND 3600),
  daily_reward INTEGER NOT NULL DEFAULT 100 CHECK (daily_reward BETWEEN 1 AND 100000),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS progression_message_cooldowns (
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  last_awarded_at INTEGER NOT NULL,
  PRIMARY KEY (guild_id, user_id)
);
CREATE TABLE IF NOT EXISTS reputation_events (
  event_id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
  giver_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (guild_id, giver_id),
  CHECK (giver_id <> receiver_id)
);
CREATE INDEX IF NOT EXISTS idx_reputation_receiver ON reputation_events(guild_id, receiver_id);
