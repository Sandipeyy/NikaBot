'use strict';

function createWelcomeRepository(db) {
  const get = db.prepare('SELECT * FROM welcome_settings WHERE guild_id = ?');
  const insert = db.prepare('INSERT OR IGNORE INTO welcome_settings (guild_id) VALUES (?)');
  const update = db.prepare(`
    UPDATE welcome_settings
    SET welcome_channel_id = @welcomeChannelId,
        goodbye_channel_id = @goodbyeChannelId,
        welcome_message = @welcomeMessage,
        goodbye_message = @goodbyeMessage,
        welcome_embed = @welcomeEmbed,
        goodbye_embed = @goodbyeEmbed,
        enabled = @enabled,
        updated_at = CURRENT_TIMESTAMP
    WHERE guild_id = @guildId
  `);

  return {
    get(guildId) {
      return get.get(String(guildId)) || null;
    },
    ensure(guildId) {
      insert.run(String(guildId));
      return get.get(String(guildId));
    },
    update(guildId, changes) {
      const current = this.ensure(guildId);
      update.run({
        guildId: String(guildId),
        welcomeChannelId: changes.welcomeChannelId ?? current.welcome_channel_id,
        goodbyeChannelId: changes.goodbyeChannelId ?? current.goodbye_channel_id,
        welcomeMessage: changes.welcomeMessage ?? current.welcome_message,
        goodbyeMessage: changes.goodbyeMessage ?? current.goodbye_message,
        welcomeEmbed: changes.welcomeEmbed ?? current.welcome_embed,
        goodbyeEmbed: changes.goodbyeEmbed ?? current.goodbye_embed,
        enabled: changes.enabled ?? current.enabled,
      });
      return get.get(String(guildId));
    },
  };
}

module.exports = { createWelcomeRepository };
