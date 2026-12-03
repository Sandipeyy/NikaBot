'use strict';

function createProgressionRepository(db) {
  const ensureGuild = db.prepare('INSERT OR IGNORE INTO guilds (guild_id) VALUES (?)');
  const ensureSettings = db.prepare('INSERT OR IGNORE INTO progression_settings (guild_id) VALUES (?)');
  const ensureMember = db.prepare('INSERT OR IGNORE INTO members (guild_id, user_id) VALUES (?, ?)');
  const getSettings = db.prepare('SELECT * FROM progression_settings WHERE guild_id = ?');
  const settingsUpdate = db.prepare(`UPDATE progression_settings SET enabled = COALESCE(@enabled, enabled),
    xp_cooldown_seconds = COALESCE(@cooldown, xp_cooldown_seconds),
    daily_reward = COALESCE(@dailyReward, daily_reward), updated_at = CURRENT_TIMESTAMP WHERE guild_id = @guildId`);

  function ensure(guildId, userId) {
    ensureGuild.run(guildId);
    ensureSettings.run(guildId);
    if (userId) ensureMember.run(guildId, userId);
  }

  return {
    getSettings(guildId) { ensure(guildId); return getSettings.get(guildId); },
    updateSettings(guildId, values) {
      ensure(guildId);
      settingsUpdate.run({ guildId, enabled: values.enabled ?? null, cooldown: values.cooldown ?? null, dailyReward: values.dailyReward ?? null });
      return getSettings.get(guildId);
    },
    awardMessage(guildId, userId, amount, now) {
      ensure(guildId, userId);
      const settings = getSettings.get(guildId);
      if (!settings.enabled) return { awarded: false, reason: 'disabled' };
      const cooldown = db.prepare('SELECT last_awarded_at FROM progression_message_cooldowns WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
      if (cooldown && now - cooldown.last_awarded_at < settings.xp_cooldown_seconds * 1000) return { awarded: false, reason: 'cooldown' };
      const previous = db.prepare('SELECT xp, level FROM members WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
      const xp = previous.xp + amount;
      const level = Math.floor(Math.sqrt(xp / 100));
      const save = db.transaction(() => {
        db.prepare('UPDATE members SET xp = ?, level = ?, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ? AND user_id = ?').run(xp, level, guildId, userId);
        db.prepare(`INSERT INTO progression_message_cooldowns (guild_id, user_id, last_awarded_at) VALUES (?, ?, ?)
          ON CONFLICT(guild_id, user_id) DO UPDATE SET last_awarded_at = excluded.last_awarded_at`).run(guildId, userId, now);
      });
      save();
      return { awarded: true, xp, level, previousLevel: previous.level, levelUp: level > previous.level, amount };
    },
    profile(guildId, userId) {
      ensure(guildId, userId);
      const member = db.prepare('SELECT xp, level, reputation FROM members WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
      const account = db.prepare('SELECT balance, daily_streak, last_daily_at FROM economy_accounts WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
      return { ...member, balance: account?.balance || 0, dailyStreak: account?.daily_streak || 0 };
    },
    leaderboard(guildId, limit = 10) {
      return db.prepare('SELECT user_id, xp, level, reputation FROM members WHERE guild_id = ? AND xp > 0 ORDER BY xp DESC, user_id ASC LIMIT ?').all(guildId, limit);
    },
    giveReputation(guildId, giverId, receiverId) {
      if (giverId === receiverId) return { ok: false, reason: 'self' };
      ensure(guildId, giverId); ensure(guildId, receiverId);
      try {
        const save = db.transaction(() => {
          db.prepare('INSERT INTO reputation_events (guild_id, giver_id, receiver_id) VALUES (?, ?, ?)').run(guildId, giverId, receiverId);
          db.prepare('UPDATE members SET reputation = reputation + 1 WHERE guild_id = ? AND user_id = ?').run(guildId, receiverId);
        });
        save();
        return { ok: true };
      } catch (error) {
        if (String(error.code).startsWith('SQLITE_CONSTRAINT')) return { ok: false, reason: 'used' };
        throw error;
      }
    },
    claimDaily(guildId, userId, now, reward) {
      ensure(guildId, userId);
      const account = db.prepare('SELECT balance, daily_streak, last_daily_at FROM economy_accounts WHERE guild_id = ? AND user_id = ?').get(guildId, userId)
        || { balance: 0, daily_streak: 0, last_daily_at: null };
      const last = account.last_daily_at ? Date.parse(account.last_daily_at) : 0;
      if (last && now - last < 86400000) return { ok: false, remaining: 86400000 - (now - last) };
      const streak = last && now - last < 172800000 ? account.daily_streak + 1 : 1;
      const claimedAt = new Date(now).toISOString();
      const save = db.transaction(() => {
        db.prepare(`INSERT INTO economy_accounts (guild_id, user_id, balance, last_daily_at, daily_streak)
          VALUES (?, ?, ?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET
          balance = economy_accounts.balance + excluded.balance, last_daily_at = excluded.last_daily_at, daily_streak = excluded.daily_streak`)
          .run(guildId, userId, reward, claimedAt, streak);
        db.prepare('INSERT INTO economy_transactions (guild_id, user_id, amount, reason) VALUES (?, ?, ?, ?)').run(guildId, userId, reward, 'daily');
      });
      save();
      return { ok: true, reward, streak, balance: account.balance + reward };
    },
  };
}

module.exports = { createProgressionRepository };
