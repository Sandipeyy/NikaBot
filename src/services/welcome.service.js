'use strict';

const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { createWelcomeRepository } = require('../database/repositories/welcome.repository');
const logger = require('../core/logger');

const DEFAULTS = Object.freeze({
  welcome: 'Welcome {user} to {server}! You are member #{memberCount}.',
  goodbye: '{username} has left {server}.',
});

function renderTemplate(template, member) {
  const replacements = {
    user: '<@' + member.id + '>',
    username: member.user.username,
    server: member.guild.name,
    memberCount: String(member.guild.memberCount || 0),
  };
  return String(template || '')
    .replace(/\{(user|username|server|memberCount)\}/gu, (match, key) => replacements[key])
    .slice(0, 2000);
}

async function sendMemberMessage(client, member, kind) {
  const settings = createWelcomeRepository(client.db).get(member.guild.id);
  if (!settings || !settings.enabled) return false;

  const isWelcome = kind === 'welcome';
  const channelId = isWelcome ? settings.welcome_channel_id : settings.goodbye_channel_id;
  if (!channelId) return false;

  const channel = member.guild.channels.cache.get(channelId)
    || await member.guild.channels.fetch(channelId).catch(() => null);
  if (!channel || !channel.isTextBased() || !channel.send) {
    logger.warn('NikaBot ' + kind + ' channel is missing or not text-based in guild ' + member.guild.id + '.');
    return false;
  }

  const me = member.guild.members.me || await member.guild.members.fetch(client.user.id).catch(() => null);
  if (!me) return false;
  const permissions = channel.permissionsFor(me);
  const required = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages];
  const useEmbed = Boolean(isWelcome ? settings.welcome_embed : settings.goodbye_embed);
  if (useEmbed) required.push(PermissionFlagsBits.EmbedLinks);
  if (!permissions || !permissions.has(required)) {
    logger.warn('NikaBot is missing permissions for the ' + kind + ' message in channel ' + channel.id + '.');
    return false;
  }

  const template = isWelcome ? settings.welcome_message : settings.goodbye_message;
  const content = renderTemplate(template, member);
  const payload = useEmbed
    ? {
        embeds: [new EmbedBuilder()
          .setColor(isWelcome ? 0x57f287 : 0xed4245)
          .setTitle(isWelcome ? 'Welcome!' : 'Goodbye')
          .setDescription(content)
          .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
          .setFooter({ text: member.guild.name })
          .setTimestamp()],
      }
    : { content };

  await channel.send({ ...payload, allowedMentions: { parse: [], users: kind === 'welcome' ? [member.id] : [] } });
  return true;
}

async function sendWelcome(client, member) {
  try {
    return await sendMemberMessage(client, member, 'welcome');
  } catch (error) {
    logger.error('Could not send welcome message for guild ' + member.guild.id, error);
    return false;
  }
}

async function sendGoodbye(client, member) {
  try {
    return await sendMemberMessage(client, member, 'goodbye');
  } catch (error) {
    logger.error('Could not send goodbye message for guild ' + member.guild.id, error);
    return false;
  }
}

module.exports = { DEFAULTS, renderTemplate, sendWelcome, sendGoodbye };
