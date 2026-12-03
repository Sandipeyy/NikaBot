UPDATE tickets
SET status = 'closed',
    closed_at = COALESCE(closed_at, CURRENT_TIMESTAMP)
WHERE status = 'open'
  AND ticket_id NOT IN (
    SELECT MAX(ticket_id)
    FROM tickets
    WHERE status = 'open'
    GROUP BY guild_id, user_id
  );

CREATE UNIQUE INDEX IF NOT EXISTS idx_tickets_one_open_per_user
  ON tickets(guild_id, user_id)
  WHERE status = 'open';

CREATE TABLE IF NOT EXISTS self_assignable_roles (
  guild_id TEXT NOT NULL REFERENCES guilds(guild_id) ON DELETE CASCADE,
  role_id TEXT NOT NULL,
  label TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS verification_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(guild_id) ON DELETE CASCADE,
  channel_id TEXT NOT NULL,
  role_id TEXT NOT NULL,
  message_id TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
