'use strict';
const logger = require('../core/logger');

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
  try {
    await command.execute({
      client, db: client.db, config: client.config, message,
      guild: message.guild, channel: message.channel, member: message.member,
      user: message.author, args: parsed.args, reply: payload => message.reply(payload),
    });
  } catch (error) {
    logger.error('Prefix command ' + parsed.name + ' failed', error);
    await message.reply('Something went wrong while running that command.').catch(() => {});
  }
}
module.exports = { handleMessage, parsePrefixMessage };
