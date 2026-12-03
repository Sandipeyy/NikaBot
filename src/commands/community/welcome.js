'use strict';

const {
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { createWelcomeRepository } = require('../../database/repositories/welcome.repository');
const { renderTemplate } = require('../../services/welcome.service');

const TYPES = ['welcome', 'goodbye'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configure welcome and goodbye messages.')
    .addSubcommand(subcommand => subcommand.setName('set-channel').setDescription('Choose where a message is sent.')
      .addStringOption(option => option.setName('type').setDescription('Message type').setRequired(true)
        .addChoices({ name: 'Welcome', value: 'welcome' }, { name: 'Goodbye', value: 'goodbye' }))
      .addChannelOption(option => option.setName('channel').setDescription('Text channel').setRequired(true)
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)))
    .addSubcommand(subcommand => subcommand.setName('set-message').setDescription('Set the message text and display style.')
      .addStringOption(option => option.setName('type').setDescription('Message type').setRequired(true)
        .addChoices({ name: 'Welcome', value: 'welcome' }, { name: 'Goodbye', value: 'goodbye' }))
      .addStringOption(option => option.setName('message').setDescription('Message text; use {user}, {username}, {server}, {memberCount}').setRequired(true).setMaxLength(2000))
      .addBooleanOption(option => option.setName('embed').setDescription('Send the message in an embed').setRequired(false)))
    .addSubcommand(subcommand => subcommand.setName('preview').setDescription('Preview a message using your own account.')
      .addStringOption(option => option.setName('type').setDescription('Message type').setRequired(true)
        .addChoices({ name: 'Welcome', value: 'welcome' }, { name: 'Goodbye', value: 'goodbye' })))
    .addSubcommand(subcommand => subcommand.setName('config').setDescription('Show the current welcome and goodbye setup.'))
    .addSubcommand(subcommand => subcommand.setName('disable').setDescription('Turn off welcome and goodbye messages.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, client, db, interaction, message } = ctx;
    const subcommand = interaction
      ? interaction.options.getSubcommand()
      : String(ctx.args[0] || 'config').toLowerCase();
    const type = interaction
      ? interaction.options.getString('type')
      : String(ctx.args[1] || '').toLowerCase();
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);

    const actor = message ? message.member : await guild.members.fetch(ctx.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return reply({ content: 'You need Manage Server permission to configure welcome messages.' });
    }

    createGuildRepository(db).ensure(guild.id);
    const repository = createWelcomeRepository(db);
    const settings = repository.ensure(guild.id);

    if (subcommand === 'set-channel') {
      const channel = interaction
        ? interaction.options.getChannel('channel')
        : guild.channels.cache.get(String(ctx.args[2] || '').replace(/[<#>]/gu, ''));
      if (!TYPES.includes(type)) return reply({ content: 'Choose welcome or goodbye.' });
      if (!channel || ![ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(channel.type)) {
        return reply({ content: 'Mention a valid text or announcement channel.' });
      }
      const bot = guild.members.me || await guild.members.fetch(client.user.id);
      if (!channel.permissionsFor(bot)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])) {
        return reply({ content: 'I need View Channel and Send Messages permissions in that channel.' });
      }
      repository.update(guild.id, type === 'welcome'
        ? { welcomeChannelId: channel.id, enabled: 1 }
        : { goodbyeChannelId: channel.id, enabled: 1 });
      return reply({ content: 'The ' + type + ' channel is now ' + channel.toString() + '.' });
    }

    if (subcommand === 'set-message') {
      if (!TYPES.includes(type)) return reply({ content: 'Choose welcome or goodbye.' });
      const text = interaction
        ? interaction.options.getString('message')
        : ctx.args.slice(2).join(' ');
      if (!text || text.length > 2000) return reply({ content: 'Message must contain between 1 and 2,000 characters.' });
      const embed = interaction ? interaction.options.getBoolean('embed') : null;
      repository.update(guild.id, type === 'welcome'
        ? { welcomeMessage: text, ...(embed === null ? {} : { welcomeEmbed: embed ? 1 : 0 }) }
        : { goodbyeMessage: text, ...(embed === null ? {} : { goodbyeEmbed: embed ? 1 : 0 }) });
      return reply({ content: 'Updated the ' + type + ' message.' });
    }

    if (subcommand === 'preview') {
      if (!TYPES.includes(type)) return reply({ content: 'Choose welcome or goodbye.' });
      const template = type === 'welcome' ? settings.welcome_message : settings.goodbye_message;
      const previewMember = message ? message.member : await guild.members.fetch(ctx.user.id);
      const content = renderTemplate(template, previewMember);
      const embed = Boolean(type === 'welcome' ? settings.welcome_embed : settings.goodbye_embed);
      return reply(embed
        ? { embeds: [{ color: type === 'welcome' ? 0x57f287 : 0xed4245, title: type === 'welcome' ? 'Welcome preview' : 'Goodbye preview', description: content }] }
        : { content });
    }

    if (subcommand === 'config') {
      const current = repository.ensure(guild.id);
      const summary = '**Welcome & Goodbye**\nStatus: ' + (current.enabled ? 'Enabled' : 'Disabled') +
        '\nWelcome channel: ' + (current.welcome_channel_id ? '<#' + current.welcome_channel_id + '>' : 'Not set') +
        '\nGoodbye channel: ' + (current.goodbye_channel_id ? '<#' + current.goodbye_channel_id + '>' : 'Not set') +
        '\nWelcome message: ' + current.welcome_message +
        '\nGoodbye message: ' + current.goodbye_message;
      return reply({ content: summary.slice(0, 1900) });
    }

    if (subcommand === 'disable') {
      repository.update(guild.id, { enabled: 0 });
      return reply({ content: 'Welcome and goodbye messages are now disabled. Your settings have been kept.' });
    }

    return reply({ content: 'Use set-channel, set-message, preview, config or disable.' });
  },
};
