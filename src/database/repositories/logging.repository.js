'use strict';

function createLoggingRepository(db) {
  const get = db.prepare('SELECT guild_id, channel_id, enabled FROM guild_logging_settings WHERE guild_id = ?');
  const upsert = db.prepare(`INSERT INTO guild_logging_settings (guild_id, channel_id, enabled)
    VALUES (?, ?, 1)
    ON CONFLICT(guild_id) DO UPDATE SET channel_id = excluded.channel_id,
      enabled = 1, updated_at = CURRENT_TIMESTAMP`);
  const disable = db.prepare('UPDATE guild_logging_settings SET enabled = 0, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ?');
  function getSettings(guildId) { return get.get(String(guildId)) || null; }
  function set(guildId, channelId) {
    upsert.run(String(guildId), String(channelId));
    return getSettings(guildId);
  }
  function clear(guildId) { return disable.run(String(guildId)).changes > 0; }
  return { set, get: getSettings, disable: clear };
}
module.exports = { createLoggingRepository };
