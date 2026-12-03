'use strict';
const { createEconomyRepository } = require('../database/repositories/economy.repository');
const TRIVIA = [
  { q: 'Which planet is known as the Red Planet?', a: ['Mars', 'Venus', 'Jupiter'], correct: 0 },
  { q: 'How many sides does a hexagon have?', a: ['Five', 'Six', 'Eight'], correct: 1 },
  { q: 'Which ocean is the largest?', a: ['Atlantic', 'Indian', 'Pacific'], correct: 2 },
  { q: 'What is the chemical symbol for water?', a: ['CO2', 'H2O', 'O2'], correct: 1 },
  { q: 'Which language runs natively in a web browser?', a: ['JavaScript', 'Python', 'C'], correct: 0 },
  { q: 'How many days are in a leap year?', a: ['365', '366', '364'], correct: 1 },
];
const WORDS = ['nebula', 'discord', 'pixel', 'comet', 'guitar', 'planet', 'journey', 'puzzle'];
function recordMessage(client, message) {
  if (!message.guild || message.author.bot || !message.content || message.content.length < 3) return;
  const content = message.content.trim().toLowerCase();
  const prefix = String(client.config.prefix || 'nika').toLowerCase();
  if (content === prefix || content.startsWith(prefix + ' ') || content.startsWith('<@' + client.user.id + '>')) return;
  createEconomyRepository(client.db).progressQuest(message.guild.id, message.author.id, 'messages');
}
function startGame(db, guildId, userId, game) {
  const now = Date.now();
  const last = db.prepare('SELECT played_at FROM economy_game_cooldowns WHERE guild_id = ? AND user_id = ? AND game = ?').get(guildId, userId, game);
  if (last && now - last.played_at < 60000) return { ok: false, remaining: 60000 - (now - last.played_at) };
  db.prepare('INSERT INTO economy_game_cooldowns (guild_id, user_id, game, played_at) VALUES (?, ?, ?, ?) ON CONFLICT(guild_id, user_id, game) DO UPDATE SET played_at = excluded.played_at').run(guildId, userId, game, now);
  return { ok: true, now };
}
function startTrivia(db, guildId, userId) {
  const cooldown = startGame(db, guildId, userId, 'trivia');
  if (!cooldown.ok) return cooldown;
  const index = Math.floor(Math.random() * TRIVIA.length);
  db.prepare('INSERT INTO economy_active_trivia (guild_id, user_id, question_index, expires_at) VALUES (?, ?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET question_index = excluded.question_index, expires_at = excluded.expires_at').run(guildId, userId, index, cooldown.now + 120000);
  return { ok: true, question: TRIVIA[index] };
}
function answerTrivia(client, guildId, userId, answer) {
  const db = client.db;
  const active = db.prepare('SELECT question_index, expires_at FROM economy_active_trivia WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  if (!active || active.expires_at < Date.now()) { db.prepare('DELETE FROM economy_active_trivia WHERE guild_id = ? AND user_id = ?').run(guildId, userId); return { ok: false, reason: 'no_question' }; }
  const question = TRIVIA[active.question_index];
  db.prepare('DELETE FROM economy_active_trivia WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
  const choice = Number(answer);
  if (!Number.isInteger(choice) || choice < 1 || choice > 3) return { ok: false, reason: 'answer' };
  const correct = choice - 1 === question.correct;
  if (correct) rewardGame(db, guildId, userId, 'trivia', 25);
  return { ok: true, correct, question, reward: correct ? 25 : 0 };
}
function startWord(db, guildId, userId) {
  const cooldown = startGame(db, guildId, userId, 'word');
  if (!cooldown.ok) return cooldown;
  const answer = WORDS[Math.floor(Math.random() * WORDS.length)];
  const chars = answer.split('');
  for (let i = chars.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  if (chars.join('') === answer) chars.reverse();
  const scrambled = chars.join('');
  db.prepare('INSERT INTO economy_active_word (guild_id, user_id, answer, scrambled, expires_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET answer = excluded.answer, scrambled = excluded.scrambled, expires_at = excluded.expires_at').run(guildId, userId, answer, scrambled, cooldown.now + 120000);
  return { ok: true, scrambled };
}
function answerWord(client, guildId, userId, answer) {
  const db = client.db;
  const active = db.prepare('SELECT answer, expires_at FROM economy_active_word WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  if (!active || active.expires_at < Date.now()) { db.prepare('DELETE FROM economy_active_word WHERE guild_id = ? AND user_id = ?').run(guildId, userId); return { ok: false, reason: 'no_question' }; }
  db.prepare('DELETE FROM economy_active_word WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
  const correct = String(answer || '').trim().toLowerCase() === active.answer;
  if (correct) rewardGame(db, guildId, userId, 'word', 20);
  return { ok: true, correct, reward: correct ? 20 : 0, answer: active.answer };
}
function rewardGame(db, guildId, userId, game, reward) {
  const repo = createEconomyRepository(db);
  repo.addCoins(guildId, userId, reward, 'game:' + game);
  repo.progressQuest(guildId, userId, 'games');
  const wins = db.prepare("SELECT COUNT(*) AS count FROM economy_transactions WHERE guild_id = ? AND user_id = ? AND reason IN ('game:trivia', 'game:word')").get(guildId, userId).count;
  if (wins >= 5) repo.unlockAchievement(guildId, userId, 'trivia_5');
}
module.exports = { recordMessage, startTrivia, answerTrivia, startWord, answerWord, TRIVIA, WORDS };
