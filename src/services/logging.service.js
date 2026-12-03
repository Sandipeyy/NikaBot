'use strict';
const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { createLoggingRepository } = require('../database/repositories/logging.repository');

async function sendGuildLog(client, guildId, { title, description, color = 0x5865f2 } = {}) {
  if (!client?.db || !guildId || !title) return false;
  try {
    const settings = createLoggingRepository(client.db).get(guildId);
    if (!settings || !settings.enabled) return false;
    const guild = client.guilds.cache.get(String(guildId));
    const channel = guild?.channels.cache.get(settings.channel_id);
    const bot = guild?.members.me;
    if (!channel || !bot) return false;
    const permissions = channel.permissionsFor(bot);
    if (!permissions?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) return false;
    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(String(title).slice(0, 256))
      .setDescription(String(description || 'No additional details.').slice(0, 4000))
      .setTimestamp(new Date());
    await channel.send({ embeds: [embed], allowedMentions: { parse: [] } });
    return true;
  } catch (error) {
    require('../core/logger').warn('Could not send configured guild log for ' + guildId, error);
    return false;
  }
}
module.exports = { sendGuildLog };
