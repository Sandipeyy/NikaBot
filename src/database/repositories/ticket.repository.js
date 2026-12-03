'use strict';

function createTicketRepository(db) {
  return {
    settings(guildId) {
      return db.prepare('SELECT * FROM ticket_settings WHERE guild_id = ?').get(guildId) || null;
    },
    setSettings(guildId, categoryId, supportRoleId) {
      db.prepare(`INSERT INTO ticket_settings (guild_id, category_id, support_role_id)
        VALUES (?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET
        category_id = excluded.category_id, support_role_id = excluded.support_role_id,
        updated_at = CURRENT_TIMESTAMP`).run(guildId, categoryId, supportRoleId || null);
      return this.settings(guildId);
    },
    openForUser(guildId, userId) {
      return db.prepare("SELECT * FROM tickets WHERE guild_id = ? AND user_id = ? AND status = 'open' ORDER BY ticket_id DESC LIMIT 1").get(guildId, userId) || null;
    },
    create(guildId, userId, channelId) {
      const result = db.prepare("INSERT INTO tickets (guild_id, user_id, channel_id, status) VALUES (?, ?, ?, 'open')").run(guildId, userId, channelId);
      return Number(result.lastInsertRowid);
    },
    get(ticketId, guildId) {
      return db.prepare('SELECT * FROM tickets WHERE ticket_id = ? AND guild_id = ?').get(ticketId, guildId) || null;
    },
    close(ticketId, guildId) {
      return db.prepare("UPDATE tickets SET status = 'closed', closed_at = CURRENT_TIMESTAMP WHERE ticket_id = ? AND guild_id = ? AND status = 'open'").run(ticketId, guildId).changes > 0;
    },
  };
}

module.exports = { createTicketRepository };
