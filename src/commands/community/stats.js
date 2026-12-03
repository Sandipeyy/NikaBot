'use strict';

const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { createStatsRepository } = require('../../database/repositories/stats.repository');
const {
  COUNTERS,
  formatCounterName,
  getCounterValues,
  refreshGuildStats,
} = require('../../services/stats.service');

const counterChoices = Object.entries(COUNTERS).map(([value, counter]) => ({
  name: counter.label,
  value,
}));

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Manage this server’s NikaStats counters.')
    .addSubcommand(subcommand => subcommand.setName('setup').setDescription('Create the server statistics channels.'))
    .addSubcommand(subcommand => subcommand.setName('add').setDescription('Add a statistics counter.')
      .addStringOption(option => option.setName('counter').setDescription('Counter to add').setRequired(true).addChoices(...counterChoices)))
    .addSubcommand(subcommand => subcommand.setName('remove').setDescription('Remove a statistics counter.')
      .addStringOption(option => option.setName('counter').setDescription('Counter to remove').setRequired(true).addChoices(...counterChoices)))
    .addSubcommand(subcommand => subcommand.setName('refresh').setDescription('Update all statistics channels now.'))
    .addSubcommand(subcommand => subcommand.setName('config').setDescription('Show this server’s statistics setup.'))
    .addSubcommand(subcommand => subcommand.setName('disable').setDescription('Stop and remove NikaStats channels.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, client, db, interaction, message } = ctx;
    const subcommand = interaction
      ? interaction.options.getSubcommand()
      : String(ctx.args[0] || 'config').toLowerCase();
    const counterType = interaction
      ? interaction.options.getString('counter')
      : String(ctx.args[1] || '').toLowerCase();

    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    if (!guild) return reply({ content: 'NikaStats can only be used in a server.' });

    const actor = message ? message.member : await guild.members.fetch(ctx.user.id);
    const bot = guild.members.me || await guild.members.fetch(client.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return reply({ content: 'You need Manage Channels permission to manage NikaStats.' });
    }
    if (!bot.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return reply({ content: 'I need Manage Channels permission to create and update counters.' });
    }

    createGuildRepository(db).ensure(guild.id);
    const repository = createStatsRepository(db);

    if (subcommand === 'setup') {
      const config = repository.getConfig(guild.id);
      let category = config?.category_id
        ? guild.channels.cache.get(config.category_id) || await guild.channels.fetch(config.category_id).catch(() => null)
        : null;

      if (!category || category.type !== ChannelType.GuildCategory) {
        category = await guild.channels.create({
          name: 'NikaStats',
          type: ChannelType.GuildCategory,
          permissionOverwrites: [{
            id: guild.roles.everyone.id,
            allow: [PermissionFlagsBits.ViewChannel],
            deny: [PermissionFlagsBits.Connect],
          }],
          reason: 'NikaStats setup',
        });
      }

      repository.saveConfig(guild.id, category.id, true);
      await guild.members.fetch().catch(() => null);
      const values = getCounterValues(guild);
      let created = 0;
      for (const type of Object.keys(COUNTERS)) {
        const existing = repository.getChannels(guild.id).find(entry => entry.counter_type === type);
        const existingChannel = existing
          ? guild.channels.cache.get(existing.channel_id) || await guild.channels.fetch(existing.channel_id).catch(() => null)
          : null;
        if (existingChannel) continue;

        const channel = await guild.channels.create({
          name: formatCounterName(type, values[type]),
          type: ChannelType.GuildVoice,
          parent: category.id,
          reason: 'NikaStats counter setup',
        });
        await channel.permissionOverwrites.edit(guild.roles.everyone, {
          ViewChannel: true,
          Connect: false,
        }, { reason: 'Keep NikaStats counters read-only' });
        repository.saveChannel(guild.id, type, channel.id);
        created++;
      }

      await refreshGuildStats(client, guild);
      return reply({ content: created
        ? 'NikaStats is ready. Created ' + created + ' counter channel(s).'
        : 'NikaStats is enabled and all counters are already in place.' });
    }

    const config = repository.getConfig(guild.id);
    if (!config || !config.enabled) {
      return reply({ content: 'NikaStats is not set up yet. Run /stats setup first.' });
    }

    if (subcommand === 'add') {
      if (!COUNTERS[counterType]) return reply({ content: 'Choose a valid counter: ' + Object.keys(COUNTERS).join(', ') + '.' });
      const existing = repository.getChannels(guild.id).find(entry => entry.counter_type === counterType);
      if (existing) return reply({ content: 'That counter already exists.' });
      const category = config.category_id
        ? guild.channels.cache.get(config.category_id) || await guild.channels.fetch(config.category_id).catch(() => null)
        : null;
      if (!category || category.type !== ChannelType.GuildCategory) {
        return reply({ content: 'The NikaStats category is missing. Run /stats setup to repair it.' });
      }
      await guild.members.fetch().catch(() => null);
      const channel = await guild.channels.create({
        name: formatCounterName(counterType, getCounterValues(guild)[counterType]),
        type: ChannelType.GuildVoice,
        parent: category.id,
        reason: 'NikaStats counter added',
      });
      await channel.permissionOverwrites.edit(guild.roles.everyone, {
        ViewChannel: true,
        Connect: false,
      }, { reason: 'Keep NikaStats counters read-only' });
      repository.saveChannel(guild.id, counterType, channel.id);
      await refreshGuildStats(client, guild);
      return reply({ content: 'Added the ' + COUNTERS[counterType].label + ' counter.' });
    }

    if (subcommand === 'remove') {
      if (!COUNTERS[counterType]) return reply({ content: 'Choose a valid counter: ' + Object.keys(COUNTERS).join(', ') + '.' });
      const entry = repository.getChannels(guild.id).find(item => item.counter_type === counterType);
      if (!entry) return reply({ content: 'That counter is not configured.' });
      const channel = guild.channels.cache.get(entry.channel_id)
        || await guild.channels.fetch(entry.channel_id).catch(() => null);
      if (channel) await channel.delete('NikaStats counter removed');
      repository.removeChannel(guild.id, counterType);
      return reply({ content: 'Removed the ' + COUNTERS[counterType].label + ' counter.' });
    }

    if (subcommand === 'refresh') {
      const result = await refreshGuildStats(client, guild);
      return reply({ content: 'NikaStats refreshed. Updated ' + result.updated + ' channel name(s).' });
    }

    if (subcommand === 'config') {
      const channels = repository.getChannels(guild.id);
      const lines = channels.map(entry => {
        const counter = COUNTERS[entry.counter_type];
        return counter ? counter.emoji + ' ' + counter.label + ': <#' + entry.channel_id + '>' : null;
      }).filter(Boolean);
      return reply({ content: '**NikaStats**\nStatus: Enabled\nCategory: ' +
        (config.category_id ? '<#' + config.category_id + '>' : 'Not set') +
        '\n' + (lines.length ? lines.join('\n') : 'No counters configured.') });
    }

    if (subcommand === 'disable') {
      const channels = repository.getChannels(guild.id);
      for (const entry of channels) {
        const channel = guild.channels.cache.get(entry.channel_id)
          || await guild.channels.fetch(entry.channel_id).catch(() => null);
        if (channel) await channel.delete('NikaStats disabled');
      }
      const category = config.category_id
        ? guild.channels.cache.get(config.category_id) || await guild.channels.fetch(config.category_id).catch(() => null)
        : null;
      if (category) await category.delete('NikaStats disabled');
      repository.disable(guild.id);
      return reply({ content: 'NikaStats has been disabled and its managed channels removed.' });
    }

    return reply({ content: 'Use /stats setup, add, remove, refresh, config or disable.' });
  },
};
