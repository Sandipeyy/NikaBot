CREATE TABLE IF NOT EXISTS welcome_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
  welcome_channel_id TEXT,
  goodbye_channel_id TEXT,
  welcome_message TEXT NOT NULL DEFAULT 'Welcome {user} to {server}! You are member #{memberCount}.',
  goodbye_message TEXT NOT NULL DEFAULT '{username} has left {server}.',
  welcome_embed INTEGER NOT NULL DEFAULT 1 CHECK (welcome_embed IN (0, 1)),
  goodbye_embed INTEGER NOT NULL DEFAULT 1 CHECK (goodbye_embed IN (0, 1)),
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_welcome_settings_enabled
  ON welcome_settings(enabled);
