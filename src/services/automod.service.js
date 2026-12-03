'use strict';

const { PermissionFlagsBits } = require('discord.js');
const { createAutomodRepository } = require('../database/repositories/automod.repository');
const logger = require('../core/logger');

const LINK_PATTERN = /https?:\/\/|www\./iu;
const INVITE_PATTERN = /(?:discord\.gg\/|discord(?:app)?\.com\/invite\/)/iu;
const recentMessages = new Map();

function getViolation(message, settings) {
  if (settings.block_invites && INVITE_PATTERN.test(message.content)) return 'Discord invite link';
  if (settings.block_links && LINK_PATTERN.test(message.content)) return 'Link';
  if (message.mentions.users.size >= settings.mention_limit) return 'Mention spam';

  const key = message.guild.id + ':' + message.author.id;
  const now = Date.now();
  const history = (recentMessages.get(key) || []).filter(entry => now - entry.time < 7000);
  history.push({ time: now, content: message.content });
  recentMessages.set(key, history);
  if (recentMessages.size > 10000) {
    for (const [entryKey, entries] of recentMessages) {
      if (!entries.length || now - entries[entries.length - 1].time >= 7000) recentMessages.delete(entryKey);
      if (recentMessages.size <= 7500) break;
    }
  }
  if (history.length >= 5 && history.every(entry => entry.content === message.content)) return 'Repeated messages';
  return null;
}

async function inspectMessage(client, message) {
  if (!message.guild || message.author.bot || !message.content) return false;
  const repository = createAutomodRepository(client.db);
  const settings = repository.get(message.guild.id);
  if (!settings) return false;

  const member = message.member;
  if (settings.honeypot_channel_id === message.channel.id) {
    if (member?.permissions.has(PermissionFlagsBits.ManageMessages)) return false;
    repository.recordCatch(message.guild.id, message.channel.id, message.author.id, message.id);
    try { await message.delete(); logger.info('Honeypot caught a message in guild ' + message.guild.id + ' from user ' + message.author.id + '.'); return true; }
    catch (error) { logger.warn('Could not remove honeypot message in guild ' + message.guild.id + ': ' + error.message); return false; }
  }

  if (!settings.enabled || member?.permissions.has(PermissionFlagsBits.ManageMessages)) return false;
  const reason = getViolation(message, settings);
  if (!reason) return false;

  const botMember = message.guild.members.me;
  const permissions = botMember && message.channel.permissionsFor(botMember);
  if (!permissions?.has(PermissionFlagsBits.ManageMessages)) return false;
  try { await message.delete(); logger.info('AutoMod removed a ' + reason + ' message in guild ' + message.guild.id + '.'); return true; }
  catch (error) { logger.warn('AutoMod could not remove a flagged message in guild ' + message.guild.id + ': ' + error.message); return false; }
}

module.exports = { LINK_PATTERN, INVITE_PATTERN, getViolation, inspectMessage };
