CREATE TABLE IF NOT EXISTS analytics_daily (
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  metric TEXT NOT NULL CHECK (metric IN ('message', 'command', 'member_join', 'member_leave', 'moderation')),
  metric_key TEXT NOT NULL DEFAULT '',
  total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (guild_id, day, metric, metric_key)
);
CREATE INDEX IF NOT EXISTS idx_analytics_daily_day ON analytics_daily(day, metric);
CREATE INDEX IF NOT EXISTS idx_analytics_daily_guild_day ON analytics_daily(guild_id, day);
