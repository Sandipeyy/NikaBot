CREATE TABLE IF NOT EXISTS automod_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
  enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
  block_links INTEGER NOT NULL DEFAULT 0 CHECK (block_links IN (0, 1)),
  block_invites INTEGER NOT NULL DEFAULT 1 CHECK (block_invites IN (0, 1)),
  mention_limit INTEGER NOT NULL DEFAULT 5 CHECK (mention_limit BETWEEN 2 AND 50),
  honeypot_channel_id TEXT,
  honeypot_catches INTEGER NOT NULL DEFAULT 0 CHECK (honeypot_catches >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS honeypot_catches (
  catch_id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
  channel_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  message_id TEXT NOT NULL,
  caught_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_honeypot_catches_guild
  ON honeypot_catches(guild_id, caught_at DESC);
