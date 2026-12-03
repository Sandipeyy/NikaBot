'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Collection } = require('discord.js');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');
const { createStatsRepository } = require('../src/database/repositories/stats.repository');
const { COUNTERS, getCounterValues, formatCounterName } = require('../src/services/stats.service');

test('NikaStats settings and counters stay isolated per server', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-stats-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try {
    const guilds = createGuildRepository(db);
    const stats = createStatsRepository(db);
    guilds.ensure('guild-a');
    guilds.ensure('guild-b');

    stats.saveConfig('guild-a', 'category-a', true);
    stats.saveChannel('guild-a', 'members', 'channel-a');
    stats.saveConfig('guild-b', 'category-b', true);
    stats.saveChannel('guild-b', 'online', 'channel-b');

    assert.equal(stats.getConfig('guild-a').category_id, 'category-a');
    assert.equal(stats.getChannels('guild-a')[0].channel_id, 'channel-a');
    assert.equal(stats.getChannels('guild-b')[0].channel_id, 'channel-b');

    stats.disable('guild-a');
    assert.equal(stats.getConfig('guild-a').enabled, 0);
    assert.deepEqual(stats.getChannels('guild-a'), []);
    assert.equal(stats.getConfig('guild-b').enabled, 1);
  } finally {
    db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('NikaStats formats all supported counter types', () => {
  for (const type of Object.keys(COUNTERS)) {
    assert.match(formatCounterName(type, 1234), /1,234/);
  }
  assert.throws(() => formatCounterName('unknown', 0), /Unknown NikaStats counter/);
});

test('member and presence counts use the matching Discord statuses', () => {
  const members = new Collection([
    ['one', { user: { bot: false } }],
    ['two', { user: { bot: true } }],
    ['three', { user: { bot: true } }],
  ]);
  const presences = new Collection([
    ['one', { status: 'online' }],
    ['two', { status: 'idle' }],
    ['three', { status: 'dnd' }],
    ['four', { status: 'offline' }],
  ]);
  assert.deepEqual(getCounterValues({
    memberCount: 4,
    premiumSubscriptionCount: 3,
    members: { cache: members },
    presences: { cache: presences },
  }), {
    members: 4,
    online: 1,
    idle: 1,
    dnd: 1,
    bots: 2,
    boosts: 3,
  });
});
