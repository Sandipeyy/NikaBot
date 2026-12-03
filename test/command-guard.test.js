'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  checkCommandCooldown,
  resetCommandCooldowns,
  DEFAULT_COOLDOWN,
  MODERATION_COOLDOWN,
} = require('../src/core/command-guard');

test('cooldowns are isolated by guild, user and command', () => {
  resetCommandCooldowns();
  const base = { guildId: 'guild-a', userId: 'user-a', commandName: 'ping', now: 1000 };
  assert.equal(checkCommandCooldown(base).allowed, true);
  assert.equal(checkCommandCooldown({ ...base, now: 1100 }).allowed, false);
  assert.equal(checkCommandCooldown({ ...base, now: 1100, commandName: 'help' }).allowed, true);
  assert.equal(checkCommandCooldown({ ...base, now: 1100, userId: 'user-b' }).allowed, true);
  assert.equal(checkCommandCooldown({ ...base, now: 1100, guildId: 'guild-b' }).allowed, true);
});

test('moderation commands receive a longer default cooldown', () => {
  resetCommandCooldowns();
  const base = { guildId: 'guild-a', userId: 'user-a', commandName: 'ban', now: 5000 };
  assert.equal(checkCommandCooldown(base).allowed, true);
  const blocked = checkCommandCooldown({ ...base, now: 6000 });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfter, 2);
  assert.ok(MODERATION_COOLDOWN > DEFAULT_COOLDOWN);
});

test('explicit command cooldown overrides the default', () => {
  resetCommandCooldowns();
  const base = { guildId: 'guild-a', userId: 'user-a', commandName: 'custom', cooldown: 500, now: 9000 };
  assert.equal(checkCommandCooldown(base).allowed, true);
  assert.equal(checkCommandCooldown({ ...base, now: 9400 }).allowed, false);
  assert.equal(checkCommandCooldown({ ...base, now: 9500 }).allowed, true);
});
