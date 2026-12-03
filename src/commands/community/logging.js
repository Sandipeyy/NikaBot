'use strict';
const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { createLoggingRepository } = require('../../database/repositories/logging.repository');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('logging')
    .setDescription('Configure the server event log channel.')
    .addSubcommand(sub => sub.setName('set').setDescription('Set the event log channel.')
      .addChannelOption(option => option.setName('channel').setDescription('Text channel for bot logs').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true)))
    .addSubcommand(sub => sub.setName('disable').setDescription('Disable server event logs.'))
    .addSubcommand(sub => sub.setName('config').setDescription('Show the current event log configuration.')),
  guildOnly: true,
  async execute(ctx) {
    const { guild, client, db, interaction, args = [] } = ctx;
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const sub = interaction ? interaction.options.getSubcommand() : String(args[0] || 'config').toLowerCase();
    const actor = ctx.message ? ctx.member : await guild.members.fetch(ctx.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return reply({ content: 'You need Manage Server permission to configure event logs.' });
    }
    const repo = createLoggingRepository(db);
    if (sub === 'config') {
      const settings = repo.get(guild.id);
      return reply({ content: settings?.enabled ? 'Event logs are enabled in <#' + settings.channel_id + '>.' : 'Event logs are currently disabled.' });
    }
    if (sub === 'disable') {
      repo.disable(guild.id);
      return reply({ content: 'Server event logs are now disabled.' });
    }
    if (sub !== 'set') return reply({ content: 'Use set, disable or config.' });
    const channelId = interaction ? interaction.options.getChannel('channel')?.id : String(args[1] || '').replace(/[<#>]/gu, '');
    const channel = channelId ? guild.channels.cache.get(channelId) : null;
    if (!channel || ![ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(channel.type)) {
      return reply({ content: 'Choose a valid text or announcement channel.' });
    }
    const bot = guild.members.me || await guild.members.fetch(client.user.id);
    if (!channel.permissionsFor(bot)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
      return reply({ content: 'I need View Channel, Send Messages and Embed Links permissions in that channel.' });
    }
    createGuildRepository(db).ensure(guild.id);
    repo.set(guild.id, channel.id);
    return reply({ content: 'Server event logs will be sent to ' + channel.toString() + '.' });
  },
};
