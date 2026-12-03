'use strict';
const logger = require('../core/logger');
const { recordAnalytics } = require('../services/analytics.service');
const { checkCommandCooldown } = require('../core/command-guard');
const { sendGuildLog } = require('../services/logging.service');
const MODERATION_COMMANDS = new Set(['ban', 'kick', 'timeout', 'warn', 'purge', 'lock', 'unlock']);

function parsePrefixMessage(content, prefix, botId) {
  const text = String(content || '').trim();
  if (!text) return null;
  const mention = botId ? new RegExp('^<@!?' + botId + '>\\s+', 'u') : null;
  let body;
  if (mention && mention.test(text)) body = text.replace(mention, '');
  else {
    const normalizedPrefix = String(prefix || 'nika');
    if (text.slice(0, normalizedPrefix.length).toLowerCase() !== normalizedPrefix.toLowerCase()) return null;
    if (text.length > normalizedPrefix.length && !/\s/u.test(text[normalizedPrefix.length])) return null;
    body = text.slice(normalizedPrefix.length).trim();
  }
  if (!body) return { name: 'help', args: [] };
  const parts = body.match(/"[^"]*"|'[^']*'|\S+/gu) || [];
  const name = parts.shift();
  const args = parts.map(value => value.replace(/^(?:"([\s\S]*)"|'([\s\S]*)')$/u, '$1$2'));
  return { name: name.toLowerCase(), args };
}
async function handleMessage(client, message) {
  if (!client.config.prefixEnabled || message.author.bot || !message.guild) return;
  const parsed = parsePrefixMessage(message.content, client.config.prefix, client.user && client.user.id);
  if (!parsed) return;
  const command = client.commands.get(parsed.name);
  if (!command) return;

  const gate = checkCommandCooldown({
    guildId: message.guild.id,
    userId: message.author.id,
    commandName: parsed.name,
    cooldown: command.cooldown,
  });
  if (!gate.allowed) {
    await message.reply('Slow down — try this command again in ' + gate.retryAfter + 's.').catch(() => {});
    return;
  }

  recordAnalytics(client, message.guild.id, 'command', parsed.name);
  if (MODERATION_COMMANDS.has(parsed.name)) recordAnalytics(client, message.guild.id, 'moderation', parsed.name);
  try {
    await command.execute({
      client, db: client.db, config: client.config, message,
      guild: message.guild, channel: message.channel, member: message.member,
      user: message.author, args: parsed.args, reply: payload => message.reply(payload),
    });
    if (MODERATION_COMMANDS.has(parsed.name)) {
      await sendGuildLog(client, message.guild.id, {
        title: 'Moderation command used',
        description: '`' + parsed.name + '` was used by ' + message.author.tag + ' (' + message.author.id + ').',
        color: 0xedaa45,
      });
    }
  } catch (error) {
    logger.error('Prefix command ' + parsed.name + ' failed', error);
    await message.reply('Something went wrong while running that command.').catch(() => {});
  }
}
module.exports = { handleMessage, parsePrefixMessage };
