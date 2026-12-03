CREATE TABLE IF NOT EXISTS ticket_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
  category_id TEXT,
  support_role_id TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS suggestion_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
  channel_id TEXT NOT NULL,
  review_role_id TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE suggestions ADD COLUMN message_id TEXT;
ALTER TABLE suggestions ADD COLUMN channel_id TEXT;
CREATE INDEX IF NOT EXISTS idx_tickets_open ON tickets(guild_id, user_id, status);
CREATE INDEX IF NOT EXISTS idx_suggestions_guild ON suggestions(guild_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reminders_due ON reminders(remind_at) WHERE delivered_at IS NULL;
