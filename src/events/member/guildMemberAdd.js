'use strict';
const { PermissionFlagsBits } = require('discord.js');
const { scheduleGuildRefresh } = require('../../services/stats.service');
const { sendWelcome } = require('../../services/welcome.service');
const { recordAnalytics } = require('../../services/analytics.service');
const { createAutoroleRepository } = require('../../database/repositories/autorole.repository');
const { sendGuildLog } = require('../../services/logging.service');
const logger = require('../../core/logger');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
    recordAnalytics(client, member.guild.id, 'member_join');
    await sendGuildLog(client, member.guild.id, {
      title: 'Member joined',
      description: member.user.tag + ' (' + member.id + ') joined the server.',
      color: 0x57f287,
    });
    try {
      const roleId = createAutoroleRepository(client.db).get(member.guild.id);
      if (roleId) {
        const role = member.guild.roles.cache.get(roleId);
        const bot = member.guild.members.me || await member.guild.members.fetch(client.user.id);
        if (role && !role.managed && role.comparePositionTo(bot.roles.highest) < 0 &&
            bot.permissions.has(PermissionFlagsBits.ManageRoles)) {
          await member.roles.add(role, 'Configured automatic member role.');
        } else {
          logger.warn('Autorole is not assignable in guild ' + member.guild.id + '.');
        }
      }
    } catch (error) {
      logger.error('Could not assign autorole in guild ' + member.guild.id, error);
    }
    await sendWelcome(client, member);
  },
};
