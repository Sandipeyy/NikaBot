'use strict';

function createSelfRoleRepository(db) {
  return {
    list(guildId) {
      return db.prepare('SELECT * FROM self_assignable_roles WHERE guild_id = ? ORDER BY label COLLATE NOCASE').all(guildId);
    },
    get(guildId, roleId) {
      return db.prepare('SELECT * FROM self_assignable_roles WHERE guild_id = ? AND role_id = ?').get(guildId, roleId) || null;
    },
    add(guildId, roleId, label, actorId) {
      return db.prepare('INSERT OR IGNORE INTO self_assignable_roles (guild_id, role_id, label, created_by) VALUES (?, ?, ?, ?)')
        .run(guildId, roleId, label, actorId).changes > 0;
    },
    remove(guildId, roleId) {
      return db.prepare('DELETE FROM self_assignable_roles WHERE guild_id = ? AND role_id = ?').run(guildId, roleId).changes > 0;
    },
  };
}

module.exports = { createSelfRoleRepository };
