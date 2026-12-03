'use strict';

function createStatsRepository(db) {
  const getConfig = db.prepare('SELECT guild_id, category_id, enabled FROM stats_config WHERE guild_id = ?');
  const getChannels = db.prepare('SELECT counter_type, channel_id FROM stats_channels WHERE guild_id = ? ORDER BY counter_type');
  const saveConfig = db.prepare(`
    INSERT INTO stats_config (guild_id, category_id, enabled)
    VALUES (@guildId, @categoryId, @enabled)
    ON CONFLICT(guild_id) DO UPDATE SET
      category_id = excluded.category_id,
      enabled = excluded.enabled,
      updated_at = CURRENT_TIMESTAMP
  `);
  const saveChannel = db.prepare(`
    INSERT INTO stats_channels (guild_id, counter_type, channel_id)
    VALUES (@guildId, @type, @channelId)
    ON CONFLICT(guild_id, counter_type) DO UPDATE SET channel_id = excluded.channel_id
  `);

  return {
    getConfig(guildId) {
      return getConfig.get(String(guildId)) || null;
    },
    getChannels(guildId) {
      return getChannels.all(String(guildId));
    },
    saveConfig(guildId, categoryId, enabled = true) {
      saveConfig.run({ guildId: String(guildId), categoryId: categoryId || null, enabled: enabled ? 1 : 0 });
    },
    saveChannel(guildId, type, channelId) {
      saveChannel.run({ guildId: String(guildId), type, channelId: String(channelId) });
    },
    removeChannel(guildId, type) {
      return db.prepare('DELETE FROM stats_channels WHERE guild_id = ? AND counter_type = ?')
        .run(String(guildId), type).changes > 0;
    },
    disable(guildId) {
      db.transaction(() => {
        db.prepare('DELETE FROM stats_channels WHERE guild_id = ?').run(String(guildId));
        db.prepare('UPDATE stats_config SET enabled = 0, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ?')
          .run(String(guildId));
      })();
    },
  };
}

module.exports = { createStatsRepository };
