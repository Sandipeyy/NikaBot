'use strict';

const SHOP = [
  { id: 'coffee', name: 'Virtual Coffee', description: 'Use it to gain 25 XP.', price: 75, type: 'consumable', effect: 'xp25' },
  { id: 'cookie', name: 'Cookie', description: 'A collectible snack for your inventory.', price: 120, type: 'collectible', effect: null },
  { id: 'star_badge', name: 'Star Badge', description: 'A shiny profile collectible.', price: 300, type: 'collectible', effect: null },
  { id: 'notebook', name: 'Notebook', description: 'A collectible for the organised ones.', price: 180, type: 'collectible', effect: null },
];
const ACHIEVEMENTS = [
  { id: 'first_purchase', name: 'First Purchase', description: 'Buy your first shop item.', reward: 50 },
  { id: 'collector_3', name: 'Little Collector', description: 'Own three different collectibles.', reward: 100 },
  { id: 'trivia_5', name: 'Quick Thinker', description: 'Complete five trivia or word challenges correctly.', reward: 125 },
];

function createEconomyRepository(db) {
  const ensure = db.prepare('INSERT OR IGNORE INTO economy_accounts (guild_id, user_id) VALUES (?, ?)');
  const getBalance = db.prepare('SELECT balance FROM economy_accounts WHERE guild_id = ? AND user_id = ?');
  for (const item of ACHIEVEMENTS) {
    db.prepare('INSERT OR IGNORE INTO economy_achievements (achievement_id, name, description, reward) VALUES (?, ?, ?, ?)')
      .run(item.id, item.name, item.description, item.reward);
  }
  function account(guildId, userId) {
    ensure.run(guildId, userId);
    return getBalance.get(guildId, userId).balance;
  }
  function transaction(guildId, userId, amount, reason) {
    db.prepare('INSERT INTO economy_transactions (guild_id, user_id, amount, reason) VALUES (?, ?, ?, ?)').run(guildId, userId, amount, reason);
  }
  function addCoins(guildId, userId, amount, reason) {
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Reward amount must be a positive integer.');
    account(guildId, userId);
    const save = db.transaction(() => {
      db.prepare('UPDATE economy_accounts SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ? AND user_id = ?').run(amount, guildId, userId);
      transaction(guildId, userId, amount, reason);
    });
    save();
    return account(guildId, userId);
  }
  function unlockAchievement(guildId, userId, achievementId) {
    const achievement = ACHIEVEMENTS.find(item => item.id === achievementId);
    if (!achievement) return false;
    const result = db.prepare('INSERT OR IGNORE INTO member_achievements (guild_id, user_id, achievement_id) VALUES (?, ?, ?)').run(guildId, userId, achievementId);
    if (result.changes && achievement.reward) addCoins(guildId, userId, achievement.reward, 'achievement:' + achievementId);
    return Boolean(result.changes);
  }
  function progressQuest(guildId, userId, questKey, amount = 1) {
    const now = new Date();
    const dailyKey = now.toISOString().slice(0, 10);
    const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
    const weekKey = now.getUTCFullYear() + '-W' + String(Math.ceil((((now - start) / 86400000) + start.getUTCDay() + 1) / 7)).padStart(2, '0');
    const definitions = [
      { period: 'daily', key: 'messages', target: 5, reward: 40 },
      { period: 'daily', key: 'games', target: 1, reward: 35 },
      { period: 'weekly', key: 'messages', target: 30, reward: 180 },
      { period: 'weekly', key: 'games', target: 5, reward: 150 },
    ].filter(item => item.key === questKey);
    for (const def of definitions) {
      const periodKey = def.period === 'daily' ? dailyKey : weekKey;
      db.prepare('INSERT OR IGNORE INTO quest_progress (guild_id, user_id, period, quest_key, target, reward, period_key) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(guildId, userId, def.period, def.key, def.target, def.reward, periodKey);
      if (amount > 0) {
        db.prepare('UPDATE quest_progress SET progress = MIN(target, progress + ?) WHERE guild_id = ? AND user_id = ? AND period = ? AND quest_key = ? AND period_key = ? AND claimed_at IS NULL')
          .run(amount, guildId, userId, def.period, def.key, periodKey);
      }
    }
  }
  return {
    catalog() { return SHOP; },
    balance: account,
    addCoins,
    buy(guildId, userId, itemId) {
      const item = SHOP.find(entry => entry.id === itemId);
      if (!item) return { ok: false, reason: 'missing' };
      account(guildId, userId);
      const owned = db.prepare('SELECT quantity FROM inventory_items WHERE guild_id = ? AND user_id = ? AND item_id = ?').get(guildId, userId, itemId);
      if (item.type === 'collectible' && owned) return { ok: false, reason: 'owned' };
      const save = db.transaction(() => {
        const result = db.prepare('UPDATE economy_accounts SET balance = balance - ? WHERE guild_id = ? AND user_id = ? AND balance >= ?').run(item.price, guildId, userId, item.price);
        if (!result.changes) return false;
        db.prepare('INSERT INTO inventory_items (guild_id, user_id, item_id, quantity) VALUES (?, ?, ?, 1) ON CONFLICT(guild_id, user_id, item_id) DO UPDATE SET quantity = quantity + 1').run(guildId, userId, itemId);
        transaction(guildId, userId, -item.price, 'purchase:' + itemId);
        if (item.type === 'collectible') db.prepare('INSERT OR IGNORE INTO collections (guild_id, user_id, collectible_id) VALUES (?, ?, ?)').run(guildId, userId, itemId);
        return true;
      });
      if (!save()) return { ok: false, reason: 'funds' };
      const first = unlockAchievement(guildId, userId, 'first_purchase');
      const collectibles = db.prepare("SELECT COUNT(*) AS count FROM inventory_items WHERE guild_id = ? AND user_id = ? AND quantity > 0 AND item_id IN ('cookie', 'star_badge', 'notebook')").get(guildId, userId).count;
      const collector = collectibles >= 3 && unlockAchievement(guildId, userId, 'collector_3');
      return { ok: true, item, balance: account(guildId, userId), unlocked: first ? 'first_purchase' : collector ? 'collector_3' : null };
    },
    inventory(guildId, userId) {
      return db.prepare('SELECT item_id, quantity FROM inventory_items WHERE guild_id = ? AND user_id = ? AND quantity > 0 ORDER BY item_id').all(guildId, userId)
        .map(row => ({ ...row, item: SHOP.find(entry => entry.id === row.item_id) })).filter(row => row.item);
    },
    use(guildId, userId, itemId) {
      const item = SHOP.find(entry => entry.id === itemId);
      if (!item || item.type !== 'consumable') return { ok: false, reason: 'not_usable' };
      const row = db.prepare('SELECT quantity FROM inventory_items WHERE guild_id = ? AND user_id = ? AND item_id = ?').get(guildId, userId, itemId);
      if (!row || row.quantity < 1) return { ok: false, reason: 'missing' };
      const save = db.transaction(() => {
        db.prepare('UPDATE inventory_items SET quantity = quantity - 1 WHERE guild_id = ? AND user_id = ? AND item_id = ?').run(guildId, userId, itemId);
        db.prepare('INSERT OR IGNORE INTO members (guild_id, user_id) VALUES (?, ?)').run(guildId, userId);
        if (item.effect === 'xp25') {
          const member = db.prepare('SELECT xp FROM members WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
          const xp = member.xp + 25;
          const level = Math.floor(Math.sqrt(xp / 100));
          db.prepare('UPDATE members SET xp = ?, level = ?, updated_at = CURRENT_TIMESTAMP WHERE guild_id = ? AND user_id = ?').run(xp, level, guildId, userId);
        }
      });
      save();
      return { ok: true, item };
    },
    transactions(guildId, userId, limit = 10) {
      return db.prepare('SELECT amount, reason, created_at FROM economy_transactions WHERE guild_id = ? AND user_id = ? ORDER BY transaction_id DESC LIMIT ?').all(guildId, userId, limit);
    },
    leaderboard(guildId, limit = 10) {
      return db.prepare('SELECT user_id, balance FROM economy_accounts WHERE guild_id = ? ORDER BY balance DESC, user_id ASC LIMIT ?').all(guildId, limit);
    },
    progressQuest,
    quests(guildId, userId) {
      progressQuest(guildId, userId, 'messages', 0);
      progressQuest(guildId, userId, 'games', 0);
      const now = new Date();
      const daily = now.toISOString().slice(0, 10);
      const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
      const week = now.getUTCFullYear() + '-W' + String(Math.ceil((((now - start) / 86400000) + start.getUTCDay() + 1) / 7)).padStart(2, '0');
      return db.prepare('SELECT period, quest_key, progress, target, reward, claimed_at FROM quest_progress WHERE guild_id = ? AND user_id = ? AND ((period = ? AND period_key = ?) OR (period = ? AND period_key = ?)) ORDER BY period, quest_key')
        .all(guildId, userId, 'daily', daily, 'weekly', week);
    },
    claimQuest(guildId, userId, period, questKey) {
      account(guildId, userId);
      const quest = this.quests(guildId, userId).find(row => row.period === period && row.quest_key === questKey);
      if (!quest) return { ok: false, reason: 'missing' };
      if (quest.claimed_at) return { ok: false, reason: 'claimed' };
      if (quest.progress < quest.target) return { ok: false, reason: 'incomplete' };
      const save = db.transaction(() => {
        const updated = db.prepare('UPDATE quest_progress SET claimed_at = CURRENT_TIMESTAMP WHERE guild_id = ? AND user_id = ? AND period = ? AND quest_key = ? AND claimed_at IS NULL').run(guildId, userId, period, questKey);
        if (!updated.changes) return false;
        db.prepare('UPDATE economy_accounts SET balance = balance + ? WHERE guild_id = ? AND user_id = ?').run(quest.reward, guildId, userId);
        transaction(guildId, userId, quest.reward, 'quest:' + period + ':' + questKey);
        return true;
      });
      return save() ? { ok: true, reward: quest.reward } : { ok: false, reason: 'claimed' };
    },
    unlockAchievement,
    achievements(guildId, userId) {
      return db.prepare('SELECT a.achievement_id, a.name, a.description, a.reward, m.unlocked_at FROM economy_achievements a LEFT JOIN member_achievements m ON m.achievement_id = a.achievement_id AND m.guild_id = ? AND m.user_id = ? ORDER BY a.achievement_id').all(guildId, userId);
    },
  };
}
module.exports = { createEconomyRepository, SHOP, ACHIEVEMENTS };
