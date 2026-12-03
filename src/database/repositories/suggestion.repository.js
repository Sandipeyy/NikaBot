'use strict';

function createSuggestionRepository(db) {
  return {
    settings(guildId) {
      return db.prepare('SELECT * FROM suggestion_settings WHERE guild_id = ?').get(guildId) || null;
    },
    setSettings(guildId, channelId, reviewRoleId) {
      db.prepare(`INSERT INTO suggestion_settings (guild_id, channel_id, review_role_id)
        VALUES (?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET
        channel_id = excluded.channel_id, review_role_id = excluded.review_role_id,
        updated_at = CURRENT_TIMESTAMP`).run(guildId, channelId, reviewRoleId || null);
      return this.settings(guildId);
    },
    create(guildId, userId, content, channelId, messageId) {
      const result = db.prepare("INSERT INTO suggestions (guild_id, user_id, content, status, channel_id, message_id) VALUES (?, ?, ?, 'pending', ?, ?)")
        .run(guildId, userId, content, channelId, messageId);
      return Number(result.lastInsertRowid);
    },
    get(guildId, suggestionId) {
      return db.prepare('SELECT * FROM suggestions WHERE guild_id = ? AND suggestion_id = ?').get(guildId, suggestionId) || null;
    },
    review(guildId, suggestionId, status) {
      return db.prepare("UPDATE suggestions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ? AND suggestion_id = ? AND status = 'pending'")
        .run(status, guildId, suggestionId).changes > 0;
    },
  };
}

module.exports = { createSuggestionRepository };
