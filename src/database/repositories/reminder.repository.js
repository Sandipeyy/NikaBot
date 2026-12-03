'use strict';

function createReminderRepository(db) {
  return {
    create(guildId, channelId, userId, message, remindAt) {
      const result = db.prepare('INSERT INTO reminders (guild_id, channel_id, user_id, message, remind_at) VALUES (?, ?, ?, ?, ?)')
        .run(guildId, channelId, userId, message, remindAt);
      return Number(result.lastInsertRowid);
    },
    list(guildId, userId) {
      return db.prepare('SELECT reminder_id, message, remind_at FROM reminders WHERE guild_id = ? AND user_id = ? AND delivered_at IS NULL ORDER BY remind_at LIMIT 10')
        .all(guildId, userId);
    },
    cancel(guildId, userId, reminderId) {
      return db.prepare('DELETE FROM reminders WHERE guild_id = ? AND user_id = ? AND reminder_id = ? AND delivered_at IS NULL')
        .run(guildId, userId, reminderId).changes > 0;
    },
    due(now) {
      return db.prepare('SELECT * FROM reminders WHERE delivered_at IS NULL AND remind_at <= ? ORDER BY remind_at LIMIT 50').all(now);
    },
    markDelivered(reminderId) {
      return db.prepare('UPDATE reminders SET delivered_at = CURRENT_TIMESTAMP WHERE reminder_id = ? AND delivered_at IS NULL')
        .run(reminderId).changes > 0;
    },
  };
}

module.exports = { createReminderRepository };
