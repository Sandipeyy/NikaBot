'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createProgressionRepository } = require('../src/database/repositories/progression.repository');

function fixture(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-progression-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try { run(db); } finally { db.close(); fs.rmSync(directory, { recursive: true, force: true }); }
}

test('XP cooldowns, levels and leaderboard stay isolated per server', () => fixture(db => {
  const repo = createProgressionRepository(db);
  const first = repo.awardMessage('guild-a', 'user-a', 100, 1000000);
  assert.equal(first.level, 1);
  assert.equal(repo.awardMessage('guild-a', 'user-a', 20, 1010000).reason, 'cooldown');
  repo.awardMessage('guild-b', 'user-a', 50, 1010000);
  assert.equal(repo.profile('guild-a', 'user-a').xp, 100);
  assert.equal(repo.profile('guild-b', 'user-a').xp, 50);
  assert.equal(repo.leaderboard('guild-a')[0].user_id, 'user-a');
}));

test('reputation cannot be self-awarded or farmed repeatedly', () => fixture(db => {
  const repo = createProgressionRepository(db);
  assert.equal(repo.giveReputation('guild-a', 'user-a', 'user-a').reason, 'self');
  assert.equal(repo.giveReputation('guild-a', 'user-a', 'user-b').ok, true);
  assert.equal(repo.giveReputation('guild-a', 'user-a', 'user-c').reason, 'used');
  assert.equal(repo.profile('guild-a', 'user-b').reputation, 1);
}));

test('daily rewards enforce a 24-hour cooldown and track streaks', () => fixture(db => {
  const repo = createProgressionRepository(db);
  const first = repo.claimDaily('guild-a', 'user-a', 100000000, 100);
  assert.equal(first.balance, 100);
  assert.equal(repo.claimDaily('guild-a', 'user-a', 100000001, 100).ok, false);
  const next = repo.claimDaily('guild-a', 'user-a', 100000000 + 86400000, 100);
  assert.equal(next.streak, 2);
  assert.equal(next.balance, 200);
}));
