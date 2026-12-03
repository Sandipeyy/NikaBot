'use strict';
const logger = require('../core/logger');
const { recordAnalytics } = require('../services/analytics.service');
const { checkCommandCooldown } = require('../core/command-guard');
const { PermissionFlagsBits } = require('discord.js');
const { createSelfRoleRepository } = require('../database/repositories/self-role.repository');
const { createVerificationRepository } = require('../database/repositories/verification.repository');
const { sendGuildLog } = require('../services/logging.service');
const MODERATION_COMMANDS = new Set(['ban', 'kick', 'timeout', 'warn', 'purge', 'lock', 'unlock']);

async function handleVerificationButton(client, interaction) {
  const guildId = interaction.customId.split(':')[2];
  if (!interaction.guild || interaction.guild.id !== guildId) {
    return interaction.reply({ content: 'This verification panel is not valid for this server.', ephemeral: true });
  }
  const settings = createVerificationRepository(client.db).get(guildId);
  if (!settings) return interaction.reply({ content: 'Verification is not currently configured.', ephemeral: true });
  if (interaction.message.id !== settings.message_id || interaction.channelId !== settings.channel_id) {
    return interaction.reply({ content: 'This verification panel is no longer active.', ephemeral: true });
  }

  const role = interaction.guild.roles.cache.get(settings.role_id);
  const member = await interaction.guild.members.fetch(interaction.user.id);
  const bot = interaction.guild.members.me || await interaction.guild.members.fetch(client.user.id);
  if (!role || role.managed || role.comparePositionTo(bot.roles.highest) >= 0 ||
      !bot.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return interaction.reply({ content: 'I cannot assign the configured verification role. Please contact a server moderator.', ephemeral: true });
  }
  if (member.roles.cache.has(role.id)) {
    return interaction.reply({ content: 'You are already verified.', ephemeral: true });
  }
  await member.roles.add(role, 'Member completed the verification button.');
  return interaction.reply({ content: 'Verification complete. Welcome!', ephemeral: true });
}

async function handleSelfRoleMenu(client, interaction) {
  const guildId = interaction.customId.split(':')[2];
  if (!interaction.guild || interaction.guild.id !== guildId) {
    return interaction.reply({ content: 'This role panel is not valid for this server.', ephemeral: true });
  }
  const allowedRoles = createSelfRoleRepository(client.db).list(guildId);
  const allowedIds = new Set(allowedRoles.map(item => item.role_id));
  const selected = new Set(interaction.values.filter(id => allowedIds.has(id)));
  if (selected.size !== interaction.values.length) {
    return interaction.reply({ content: 'This panel contains an invalid role selection. Ask a moderator to refresh it.', ephemeral: true });
  }

  const member = await interaction.guild.members.fetch(interaction.user.id);
  const bot = interaction.guild.members.me || await interaction.guild.members.fetch(client.user.id);
  if (!bot.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return interaction.reply({ content: 'I need Manage Roles permission to update your roles.', ephemeral: true });
  }

  const changes = [];
  for (const item of allowedRoles) {
    const role = interaction.guild.roles.cache.get(item.role_id);
    if (!role || role.managed || role.comparePositionTo(bot.roles.highest) >= 0) continue;
    const hasRole = member.roles.cache.has(role.id);
    const wantsRole = selected.has(role.id);
    if (wantsRole && !hasRole) {
      await member.roles.add(role, 'Member updated self-assignable roles.');
      changes.push('+' + role.name);
    } else if (!wantsRole && hasRole) {
      await member.roles.remove(role, 'Member updated self-assignable roles.');
      changes.push('-' + role.name);
    }
  }

  return interaction.reply({
    content: changes.length ? 'Updated your roles: ' + changes.join(', ') : 'Your roles are already up to date.',
    ephemeral: true,
  });
}

async function handleInteraction(client, interaction) {
  if (interaction.isButton() && interaction.customId.startsWith('nika:verify:')) {
    try { return await handleVerificationButton(client, interaction); }
    catch (error) {
      logger.error('Verification interaction failed', error);
      if (!interaction.replied) await interaction.reply({ content: 'Verification could not be completed. Please contact a moderator.', ephemeral: true }).catch(() => {});
      return;
    }
  }
  if (interaction.isStringSelectMenu() && interaction.customId.startsWith('nika:selfroles:')) {
    try { return await handleSelfRoleMenu(client, interaction); }
    catch (error) {
      logger.error('Self-role interaction failed', error);
      if (!interaction.replied) await interaction.reply({ content: 'Your role selection could not be saved. Please try again.', ephemeral: true }).catch(() => {});
      return;
    }
  }
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  const reply = payload => interaction.deferred || interaction.replied
    ? interaction.followUp(payload)
    : interaction.reply(payload);

  if (!command) {
    await reply({ content: 'That command is not available right now.', ephemeral: true }).catch(() => {});
    return;
  }
  if (command.guildOnly && !interaction.guildId) {
    await reply({ content: 'This command can only be used in a server.', ephemeral: true });
    return;
  }

  if (interaction.guildId) {
    const gate = checkCommandCooldown({
      guildId: interaction.guildId,
      userId: interaction.user.id,
      commandName: interaction.commandName,
      cooldown: command.cooldown,
    });
    if (!gate.allowed) {
      await reply({ content: 'Slow down — try this command again in ' + gate.retryAfter + 's.', ephemeral: true }).catch(() => {});
      return;
    }
    recordAnalytics(client, interaction.guildId, 'command', interaction.commandName);
    if (MODERATION_COMMANDS.has(interaction.commandName)) recordAnalytics(client, interaction.guildId, 'moderation', interaction.commandName);
  }

  try {
    await command.execute({
      client, db: client.db, config: client.config, interaction,
      guild: interaction.guild, channel: interaction.channel,
      member: interaction.member, user: interaction.user, args: [], reply,
    });
    if (MODERATION_COMMANDS.has(interaction.commandName)) {
      await sendGuildLog(client, interaction.guildId, {
        title: 'Moderation command used',
        description: '`/' + interaction.commandName + '` was used by ' + interaction.user.tag + ' (' + interaction.user.id + ').',
        color: 0xedaa45,
      });
    }
  } catch (error) {
    logger.error('Command /' + interaction.commandName + ' failed', error);
    await reply({ content: 'Something went wrong while running that command.', ephemeral: true }).catch(() => {});
  }
}

module.exports = { handleInteraction, handleVerificationButton, handleSelfRoleMenu };
