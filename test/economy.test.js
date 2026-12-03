'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');
const { createEconomyRepository } = require('../src/database/repositories/economy.repository');
const { startTrivia, answerTrivia, TRIVIA } = require('../src/services/economy.service');

function fixture(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-economy-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try { createGuildRepository(db).ensure('guild-a'); run(db); }
  finally { db.close(); fs.rmSync(directory, { recursive: true, force: true }); }
}

test('shop purchases are atomic, inventory persists and collectibles unlock achievements', () => fixture(db => {
  const repo = createEconomyRepository(db);
  repo.addCoins('guild-a', 'user-a', 1000, 'test-funding');
  const bought = repo.buy('guild-a', 'user-a', 'cookie');
  assert.equal(bought.ok, true);
  assert.equal(repo.buy('guild-a', 'user-a', 'cookie').reason, 'owned');
  assert.equal(repo.inventory('guild-a', 'user-a')[0].quantity, 1);
  assert.equal(repo.achievements('guild-a', 'user-a').find(row => row.achievement_id === 'first_purchase').unlocked_at !== null, true);
  const coffee = repo.buy('guild-a', 'user-a', 'coffee');
  assert.equal(coffee.ok, true);
  assert.equal(repo.use('guild-a', 'user-a', 'coffee').ok, true);
  assert.equal(db.prepare('SELECT xp FROM members WHERE guild_id = ? AND user_id = ?').get('guild-a', 'user-a').xp, 25);
}));

test('daily and weekly quests track progress and can only be claimed once', () => fixture(db => {
  const repo = createEconomyRepository(db);
  repo.progressQuest('guild-a', 'user-a', 'messages', 5);
  const daily = repo.quests('guild-a', 'user-a').find(row => row.period === 'daily' && row.quest_key === 'messages');
  assert.equal(daily.progress, 5);
  assert.equal(repo.claimQuest('guild-a', 'user-a', 'daily', 'messages').ok, true);
  assert.equal(repo.claimQuest('guild-a', 'user-a', 'daily', 'messages').reason, 'claimed');
  assert.equal(repo.balance('guild-a', 'user-a'), 40);
}));

test('trivia has a cooldown and correct answers reward virtual coins', () => fixture(db => {
  const client = { db };
  const started = startTrivia(db, 'guild-a', 'user-a');
  assert.equal(started.ok, true);
  assert.equal(startTrivia(db, 'guild-a', 'user-a').ok, false);
  const correct = TRIVIA.findIndex(item => item.q === started.question.q);
  const answer = started.question.correct + 1;
  const result = answerTrivia(client, 'guild-a', 'user-a', answer);
  assert.equal(result.correct, true);
  assert.equal(repoBalance(db, 'guild-a', 'user-a'), 25);
}));
function repoBalance(db, guildId, userId) {
  return db.prepare('SELECT balance FROM economy_accounts WHERE guild_id = ? AND user_id = ?').get(guildId, userId).balance;
}
