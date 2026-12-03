'use strict';

const { createProgressionRepository } = require('../database/repositories/progression.repository');

function xpForNextLevel(level) { return (level + 1) ** 2 * 100; }

function awardMessageXp(client, message) {
  if (!message.guild || message.author.bot || !message.content || message.content.length < 3) return null;
  const content = message.content.trim();
  const prefix = String(client.config.prefix || 'nika').toLowerCase();
  if (content.toLowerCase().startsWith(prefix + ' ') || content.toLowerCase() === prefix) return null;
  if (client.user && content.startsWith('<@' + client.user.id + '>')) return null;
  const repository = createProgressionRepository(client.db);
  const result = repository.awardMessage(message.guild.id, message.author.id, 15 + Math.floor(Math.random() * 11), Date.now());
  if (result.awarded && result.levelUp) {
    message.channel.send('🎉 <@' + message.author.id + '> reached **level ' + result.level + '**!').catch(() => {});
  }
  return result;
}

module.exports = { awardMessageXp, xpForNextLevel };
