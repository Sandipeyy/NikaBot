'use strict';

function createAutoroleRepository(db) {
  return {
    get(guildId) {
      const row = db.prepare('SELECT autorole_id FROM guild_settings WHERE guild_id = ?').get(guildId);
      return row?.autorole_id || null;
    },
    set(guildId, roleId) {
      db.prepare('UPDATE guild_settings SET autorole_id = ?, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ?').run(roleId, guildId);
    },
    clear(guildId) {
      db.prepare('UPDATE guild_settings SET autorole_id = NULL, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ?').run(guildId);
    },
  };
}
module.exports = { createAutoroleRepository };
