'use strict';

const { createStatsRepository } = require('../database/repositories/stats.repository');

const COUNTERS = Object.freeze({
  members: { emoji: '👥', label: 'Members' },
  online: { emoji: '🟢', label: 'Online' },
  idle: { emoji: '🌙', label: 'Idle' },
  dnd: { emoji: '⛔', label: 'DND' },
  bots: { emoji: '🤖', label: 'Bots' },
  boosts: { emoji: '🚀', label: 'Boosts' },
});

const refreshTimers = new Map();
const REFRESH_INTERVAL = 10 * 60 * 1000;
const EVENT_DEBOUNCE = 15 * 1000;

function getCounterValues(guild) {
  const presences = guild.presences?.cache?.values
    ? [...guild.presences.cache.values()]
    : [];
  const members = guild.members?.cache;
  const botCount = members?.filter
    ? members.filter(member => member.user.bot).size
    : 0;

  return {
    members: guild.memberCount || 0,
    online: presences.filter(presence => presence.status === 'online').length,
    idle: presences.filter(presence => presence.status === 'idle').length,
    dnd: presences.filter(presence => presence.status === 'dnd').length,
    bots: botCount,
    boosts: guild.premiumSubscriptionCount || 0,
  };
}

function formatCounterName(type, value) {
  const counter = COUNTERS[type];
  if (!counter) throw new Error('Unknown NikaStats counter: ' + type);
  return counter.emoji + ' ' + counter.label + ': ' + Number(value || 0).toLocaleString('en-US');
}

async function refreshGuildStats(client, guild) {
  const repository = createStatsRepository(client.db);
  const config = repository.getConfig(guild.id);
  if (!config || !config.enabled) return { updated: 0, skipped: true };

  const values = getCounterValues(guild);
  let updated = 0;
  for (const entry of repository.getChannels(guild.id)) {
    const name = formatCounterName(entry.counter_type, values[entry.counter_type]);
    let channel = guild.channels.cache.get(entry.channel_id);
    if (!channel) channel = await guild.channels.fetch(entry.channel_id).catch(() => null);
    if (!channel) {
      repository.removeChannel(guild.id, entry.counter_type);
      continue;
    }
    if (channel.name !== name) {
      await channel.setName(name, 'NikaStats automatic counter refresh');
      updated++;
    }
  }
  return { updated, skipped: false };
}

function scheduleGuildRefresh(client, guildId) {
  const key = String(guildId);
  const previous = refreshTimers.get(key);
  if (previous) clearTimeout(previous);

  const timer = setTimeout(async () => {
    refreshTimers.delete(key);
    const guild = client.guilds.cache.get(key);
    if (!guild) return;
    try {
      await refreshGuildStats(client, guild);
    } catch (error) {
      require('../core/logger').error('NikaStats refresh failed for guild ' + key, error);
    }
  }, EVENT_DEBOUNCE);
  timer.unref?.();
  refreshTimers.set(key, timer);
}

async function refreshAllStats(client) {
  for (const guild of client.guilds.cache.values()) {
    try {
      await refreshGuildStats(client, guild);
    } catch (error) {
      require('../core/logger').error('NikaStats refresh failed for guild ' + guild.id, error);
    }
  }
}

async function startStatsUpdater(client) {
  if (client.statsInterval) clearInterval(client.statsInterval);

  const repository = createStatsRepository(client.db);
  for (const guild of client.guilds.cache.values()) {
    const config = repository.getConfig(guild.id);
    if (!config?.enabled) continue;
    try {
      await guild.members.fetch();
    } catch (error) {
      require('../core/logger').warn('Could not load all members for NikaStats in ' + guild.id, error);
    }
  }

  await refreshAllStats(client);
  client.statsInterval = setInterval(() => void refreshAllStats(client), REFRESH_INTERVAL);
  client.statsInterval.unref?.();
}

function stopStatsUpdater(client) {
  if (client.statsInterval) clearInterval(client.statsInterval);
  client.statsInterval = null;
  for (const timer of refreshTimers.values()) clearTimeout(timer);
  refreshTimers.clear();
}

module.exports = {
  COUNTERS,
  EVENT_DEBOUNCE,
  REFRESH_INTERVAL,
  getCounterValues,
  formatCounterName,
  refreshGuildStats,
  scheduleGuildRefresh,
  startStatsUpdater,
  stopStatsUpdater,
};
