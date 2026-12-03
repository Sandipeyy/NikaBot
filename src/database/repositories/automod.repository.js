'use strict';

function createAutomodRepository(db) {
  const get = db.prepare('SELECT * FROM automod_settings WHERE guild_id = ?');
  const ensure = db.prepare('INSERT OR IGNORE INTO automod_settings (guild_id) VALUES (?)');
  const update = db.prepare(`
    UPDATE automod_settings
    SET enabled = @enabled,
        block_links = @blockLinks,
        block_invites = @blockInvites,
        mention_limit = @mentionLimit,
        honeypot_channel_id = @honeypotChannelId,
        updated_at = CURRENT_TIMESTAMP
    WHERE guild_id = @guildId
  `);
  const addCatch = db.prepare(`
    INSERT INTO honeypot_catches (guild_id, channel_id, user_id, message_id)
    VALUES (?, ?, ?, ?)
  `);
  const increment = db.prepare(`
    UPDATE automod_settings
    SET honeypot_catches = honeypot_catches + 1, updated_at = CURRENT_TIMESTAMP
    WHERE guild_id = ?
  `);
  const recent = db.prepare(`
    SELECT user_id, channel_id, caught_at
    FROM honeypot_catches WHERE guild_id = ?
    ORDER BY catch_id DESC LIMIT ?
  `);

  return {
    get(guildId) { return get.get(String(guildId)) || null; },
    ensure(guildId) {
      ensure.run(String(guildId));
      return get.get(String(guildId));
    },
    update(guildId, changes) {
      const current = this.ensure(guildId);
      update.run({
        guildId: String(guildId),
        enabled: changes.enabled ?? current.enabled,
        blockLinks: changes.blockLinks ?? current.block_links,
        blockInvites: changes.blockInvites ?? current.block_invites,
        mentionLimit: changes.mentionLimit ?? current.mention_limit,
        honeypotChannelId: changes.honeypotChannelId === undefined
          ? current.honeypot_channel_id : changes.honeypotChannelId,
      });
      return get.get(String(guildId));
    },
    recordCatch(guildId, channelId, userId, messageId) {
      const record = db.transaction(() => {
        addCatch.run(String(guildId), String(channelId), String(userId), String(messageId));
        increment.run(String(guildId));
      });
      record();
      return get.get(String(guildId));
    },
    recent(guildId, limit = 5) {
      return recent.all(String(guildId), Math.max(1, Math.min(20, Number(limit) || 5)));
    },
  };
}

module.exports = { createAutomodRepository };
