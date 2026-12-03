'use strict';

function createGuildRepository(db) {
  const ensure = db.transaction(guildId => {
    db.prepare('INSERT OR IGNORE INTO guilds (guild_id) VALUES (?)').run(guildId);
    db.prepare('INSERT OR IGNORE INTO guild_settings (guild_id) VALUES (?)').run(guildId);
  });

  return {
    ensure(guildId) {
      if (!guildId) throw new TypeError('guildId is required');
      ensure(String(guildId));
    },
  };
}

module.exports = { createGuildRepository };
