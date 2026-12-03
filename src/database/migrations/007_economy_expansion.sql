CREATE TABLE IF NOT EXISTS economy_shop_items (
  item_id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0), item_type TEXT NOT NULL CHECK (item_type IN ('consumable', 'collectible')), effect TEXT
);
CREATE TABLE IF NOT EXISTS economy_achievements (achievement_id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, reward INTEGER NOT NULL DEFAULT 0 CHECK (reward >= 0));
CREATE TABLE IF NOT EXISTS member_achievements (
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE, user_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL REFERENCES economy_achievements(achievement_id), unlocked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (guild_id, user_id, achievement_id)
);
CREATE TABLE IF NOT EXISTS quest_progress (
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE, user_id TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('daily', 'weekly')), quest_key TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0), target INTEGER NOT NULL CHECK (target > 0),
  reward INTEGER NOT NULL CHECK (reward >= 0), claimed_at TEXT, period_key TEXT NOT NULL,
  PRIMARY KEY (guild_id, user_id, period, quest_key, period_key)
);
CREATE TABLE IF NOT EXISTS economy_game_cooldowns (guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE, user_id TEXT NOT NULL, game TEXT NOT NULL, played_at INTEGER NOT NULL, PRIMARY KEY (guild_id, user_id, game));
CREATE TABLE IF NOT EXISTS economy_active_trivia (guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE, user_id TEXT NOT NULL, question_index INTEGER NOT NULL, expires_at INTEGER NOT NULL, PRIMARY KEY (guild_id, user_id));
CREATE TABLE IF NOT EXISTS economy_active_word (guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE, user_id TEXT NOT NULL, answer TEXT NOT NULL, scrambled TEXT NOT NULL, expires_at INTEGER NOT NULL, PRIMARY KEY (guild_id, user_id));
CREATE INDEX IF NOT EXISTS idx_economy_transactions_user ON economy_transactions(guild_id, user_id, transaction_id DESC);
CREATE INDEX IF NOT EXISTS idx_quest_progress_user ON quest_progress(guild_id, user_id, period, period_key);
