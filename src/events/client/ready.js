'use strict';

const { REST, Routes, ActivityType } = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { startStatsUpdater } = require('../../services/stats.service');
const { startReminderScheduler, deliverDueReminders } = require('../../services/reminder.service');
const logger = require('../../core/logger');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    const guilds = createGuildRepository(client.db);
    for (const guild of client.guilds.cache.values()) guilds.ensure(guild.id);

    const rest = new REST({ version: '10' }).setToken(client.config.token);
    const body = [...client.commands.values()].map(command => command.data.toJSON());
    await rest.put(Routes.applicationCommands(client.config.clientId), { body });
    await startStatsUpdater(client);
    startReminderScheduler(client);
    await deliverDueReminders(client);

    client.user.setPresence({
      activities: [{ name: client.config.prefix + ' help', type: ActivityType.Listening }],
      status: 'online',
    });
    logger.info('Logged in as ' + client.user.tag + '; registered ' + body.length + ' slash commands across ' + client.guilds.cache.size + ' servers.');
  },
};
