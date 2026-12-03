'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
const required = [
  'src/index.js',
  'src/core/config.js',
  'src/core/client.js',
  'src/core/startup.js',
  'src/core/shutdown.js',
  'src/core/dashboard.js',
  'src/handlers/command.handler.js',
  'src/handlers/event.handler.js',
  'src/database/connection.js',
  'src/database/migrations/001_initial.sql',
  'src/database/migrations/002_nikastats.sql',
  'src/database/migrations/003_welcome_goodbye.sql',
  'src/database/migrations/004_automod_honeypot.sql',
  'src/database/migrations/005_progression.sql',
  'src/database/migrations/006_community_tools.sql',
  'src/database/migrations/007_economy_expansion.sql',
  'src/database/migrations/008_analytics.sql',
  'src/database/migrations/009_roles_verification_ticket_safety.sql',
  'src/database/migrations/010_guild_logging.sql',
  'src/database/repositories/stats.repository.js',
  'src/database/repositories/welcome.repository.js',
  'src/database/repositories/automod.repository.js',
  'src/database/repositories/progression.repository.js',
  'src/database/repositories/ticket.repository.js',
  'src/database/repositories/suggestion.repository.js',
  'src/database/repositories/reminder.repository.js',
  'src/database/repositories/economy.repository.js',
  'src/database/repositories/analytics.repository.js',
  'src/database/repositories/self-role.repository.js',
  'src/database/repositories/verification.repository.js',
  'src/database/repositories/autorole.repository.js',
  'src/database/repositories/logging.repository.js',
  'src/services/stats.service.js',
  'src/services/welcome.service.js',
  'src/services/automod.service.js',
  'src/services/progression.service.js',
  'src/services/reminder.service.js',
  'src/services/economy.service.js',
  'src/services/analytics.service.js',
  'src/services/logging.service.js',
  'src/commands/community/stats.js',
  'src/commands/community/weekly.js',
  'src/commands/community/welcome.js',
  'src/commands/community/rank.js',
  'src/commands/community/profile.js',
  'src/commands/community/leaderboard.js',
  'src/commands/community/reputation.js',
  'src/commands/community/progression.js',
  'src/commands/community/ticket.js',
  'src/commands/community/suggestion.js',
  'src/commands/community/remind.js',
  'src/commands/community/roles.js',
  'src/commands/community/autorole.js',
  'src/commands/community/verify.js',
  'src/commands/community/logging.js',
  'src/commands/economy/daily.js',
  'src/commands/economy/balance.js',
  'src/commands/economy/shop.js',
  'src/commands/economy/buy.js',
  'src/commands/economy/inventory.js',
  'src/commands/economy/use.js',
  'src/commands/economy/transactions.js',
  'src/commands/economy/quests.js',
  'src/commands/economy/quest-claim.js',
  'src/commands/economy/trivia.js',
  'src/commands/economy/trivia-answer.js',
  'src/commands/economy/achievements.js',
  'src/commands/economy/economy-leaderboard.js',
  'src/commands/economy/word.js',
  'src/commands/economy/word-answer.js',
  'src/commands/moderation/automod.js',
  'src/commands/moderation/honeypot.js',
  'dashboard/index.html',
];

for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) throw new Error('Missing required architecture file: ' + file);
}

const rootJavaScript = fs.readdirSync(root).filter(file => file.endsWith('.js'));
if (rootJavaScript.length) throw new Error('Unexpected root JavaScript files: ' + rootJavaScript.join(', '));

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
const sourceFiles = walk(src).map(file => path.relative(src, file).toLowerCase());
for (const term of ['music', 'ai-chat', 'chat-ai']) {
  if (sourceFiles.some(file => file.includes(term))) throw new Error('Legacy feature remains in source: ' + term);
}
console.log('Architecture check passed.');
