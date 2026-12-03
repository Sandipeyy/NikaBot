'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');
const { createAnalyticsRepository } = require('../src/database/repositories/analytics.repository');
const { safeEqual } = require('../src/core/dashboard');

function fixture(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-analytics-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try { createGuildRepository(db).ensure('guild-a'); createGuildRepository(db).ensure('guild-b'); run(db); }
  finally { db.close(); fs.rmSync(directory, { recursive: true, force: true }); }
}
test('analytics store aggregate counts per server and day without member identifiers', () => fixture(db => {
  const repo = createAnalyticsRepository(db);
  repo.record('guild-a', 'message'); repo.record('guild-a', 'message');
  repo.record('guild-a', 'command', 'help'); repo.record('guild-a', 'command', 'rank');
  repo.record('guild-a', 'member_join'); repo.record('guild-a', 'moderation', 'warn');
  repo.record('guild-new', 'message');
  repo.record('guild-a', 'moderation', 'ban'); repo.record('guild-b', 'message');
  assert.deepEqual(repo.totals('guild-a', 7), { messages: 2, commands: 2, joins: 1, leaves: 0, moderation: 2 });
  assert.equal(repo.totals('guild-b', 7).messages, 1);
  assert.deepEqual(repo.topCommands('guild-a', 7, 5), [{ command: 'help', uses: 1 }, { command: 'rank', uses: 1 }]);
  assert.deepEqual(repo.moderationBreakdown('guild-a', 7), [{ action: 'ban', uses: 1 }, { action: 'warn', uses: 1 }]);
  assert.equal(repo.guilds().length, 3);
  assert.equal(repo.totals('guild-new', 7).messages, 1);
  assert.equal(repo.series('guild-a', 7).length, 7);
  const columns = db.prepare('PRAGMA table_info(analytics_daily)').all().map(row => row.name);
  assert.equal(columns.includes('user_id'), false); assert.equal(columns.includes('message_content'), false);
}));
test('dashboard token comparison checks equal length and content safely', () => {
  assert.equal(safeEqual('private-token-123', 'private-token-123'), true);
  assert.equal(safeEqual('private-token-123', 'private-token-124'), false);
  assert.equal(safeEqual('short', 'longer'), false);
});
