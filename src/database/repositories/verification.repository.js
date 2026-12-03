'use strict';

function createVerificationRepository(db) {
  return {
    get(guildId) {
      return db.prepare('SELECT * FROM verification_settings WHERE guild_id = ?').get(guildId) || null;
    },
    set(guildId, channelId, roleId, messageId) {
      db.prepare('INSERT INTO verification_settings (guild_id, channel_id, role_id, message_id) VALUES (?, ?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = excluded.channel_id, role_id = excluded.role_id, message_id = excluded.message_id, updated_at = CURRENT_TIMESTAMP')
        .run(guildId, channelId, roleId, messageId || null);
      return this.get(guildId);
    },
    remove(guildId) {
      return db.prepare('DELETE FROM verification_settings WHERE guild_id = ?').run(guildId).changes > 0;
    },
  };
}
module.exports = { createVerificationRepository };
