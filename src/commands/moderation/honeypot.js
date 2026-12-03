'use strict';

const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { createAutomodRepository } = require('../../database/repositories/automod.repository');
const { createGuildRepository } = require('../../database/repositories/guild.repository');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('honeypot')
    .setDescription('Manage the honeypot channel and review catches.')
    .addSubcommand(command => command.setName('set-channel').setDescription('Set the channel used as a honeypot.')
      .addChannelOption(option => option.setName('channel').setDescription('Honeypot channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
    .addSubcommand(command => command.setName('status').setDescription('Show honeypot status and total catches.'))
    .addSubcommand(command => command.setName('recent').setDescription('Show the latest honeypot catches.'))
    .addSubcommand(command => command.setName('disable').setDescription('Disable the honeypot channel.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, db, interaction, args, member } = ctx;
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const actor = member || await guild.members.fetch(ctx.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return reply({ content: 'You need Manage Server permission to manage the honeypot.' });
    }
    createGuildRepository(db).ensure(guild.id);
    const repository = createAutomodRepository(db);
    const subcommand = interaction ? interaction.options.getSubcommand() : String(args[0] || 'status').toLowerCase();

    if (subcommand === 'set-channel') {
      const channel = interaction ? interaction.options.getChannel('channel') : null;
      if (!channel) return reply({ content: 'Use /honeypot set-channel and choose a text channel.' });
      repository.update(guild.id, { honeypotChannelId: channel.id });
      return reply({ content: 'Honeypot channel set to <#' + channel.id + '>. Messages from non-moderators there will be removed and counted.' });
    }
    if (subcommand === 'disable') {
      repository.update(guild.id, { honeypotChannelId: null });
      return reply({ content: 'Honeypot is disabled. Previous catch records are preserved.' });
    }
    const settings = repository.ensure(guild.id);
    if (subcommand === 'recent') {
      const catches = repository.recent(guild.id, 10);
      const lines = catches.map((entry, index) => (index + 1) + '. <@' + entry.user_id + '> — <t:' +
        Math.floor(new Date(entry.caught_at + 'Z').getTime() / 1000) + ':R>');
      return reply({ content: '**Recent honeypot catches**\n' + (lines.length ? lines.join('\n') : 'No catches yet.') });
    }
    return reply({ content: '**NikaBot Honeypot**\nStatus: ' + (settings.honeypot_channel_id ? 'Enabled' : 'Disabled') +
      '\nChannel: ' + (settings.honeypot_channel_id ? '<#' + settings.honeypot_channel_id + '>' : 'Not set') +
      '\n**Total caught:** ' + settings.honeypot_catches });
  },
};
