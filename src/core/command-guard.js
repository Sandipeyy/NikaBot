'use strict';

const attempts = new Map();
const DEFAULT_COOLDOWN = 1200;
const MODERATION_COOLDOWN = 2500;
const MAX_ENTRIES = 10000;

function checkCommandCooldown({ guildId, userId, commandName, now = Date.now(), cooldown }) {
  if (!guildId || !userId || !commandName) return { allowed: true, retryAfter: 0 };

  const name = commandName.toLowerCase();
  const key = guildId + ':' + userId + ':' + name;
  const duration = Number.isFinite(cooldown) && cooldown >= 0
    ? cooldown
    : (['ban', 'kick', 'timeout', 'warn', 'purge', 'lock', 'unlock'].includes(name)
      ? MODERATION_COOLDOWN
      : DEFAULT_COOLDOWN);
  const previous = attempts.get(key);

  if (previous !== undefined && now - previous < duration) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((duration - (now - previous)) / 1000)) };
  }

  attempts.set(key, now);
  if (attempts.size > MAX_ENTRIES) {
    for (const [entry, timestamp] of attempts) {
      if (now - timestamp > MODERATION_COOLDOWN * 4) attempts.delete(entry);
    }
    while (attempts.size > MAX_ENTRIES * 0.75) {
      const oldest = attempts.keys().next().value;
      if (oldest === undefined) break;
      attempts.delete(oldest);
    }
  }
  return { allowed: true, retryAfter: 0 };
}

function resetCommandCooldowns() {
  attempts.clear();
}

module.exports = { checkCommandCooldown, resetCommandCooldowns, DEFAULT_COOLDOWN, MODERATION_COOLDOWN };
