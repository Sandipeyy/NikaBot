'use strict';

const {
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { createVerificationRepository } = require('../../database/repositories/verification.repository');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Set up a button-based member verification panel.')
    .addSubcommand(sub => sub.setName('setup').setDescription('Choose the verification channel and member role.')
      .addChannelOption(option => option.setName('channel').setDescription('Where the verification panel is posted').setRequired(true).addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement))
      .addRoleOption(option => option.setName('role').setDescription('Role given after verification').setRequired(true)))
    .addSubcommand(sub => sub.setName('disable').setDescription('Disable button verification.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, client, db, interaction, user } = ctx;
    const reply = payload => ctx.reply({ ...payload, ephemeral: true });
    const actor = await guild.members.fetch(user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return reply({ content: 'You need Manage Server permission to configure verification.' });
    }
    const repo = createVerificationRepository(db);
    const sub = interaction.options.getSubcommand();
    if (sub === 'setup' && !actor.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return reply({ content: 'You also need Manage Roles permission to configure the verification role.' });
    }
    if (sub === 'disable') {
      repo.remove(guild.id);
      return reply({ content: 'Verification has been disabled.' });
    }

    const channel = interaction.options.getChannel('channel');
    const role = interaction.options.getRole('role');
    const bot = guild.members.me || await guild.members.fetch(client.user.id);
    if (!channel || ![ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(channel.type)) {
      return reply({ content: 'Choose a text or announcement channel.' });
    }
    if (!role || role.id === guild.id || role.managed || role.comparePositionTo(bot.roles.highest) >= 0 ||
        (actor.id !== guild.ownerId && role.comparePositionTo(actor.roles.highest) >= 0)) {
      return reply({ content: 'Choose a normal member role below both your highest role and my highest role.' });
    }
    if (!channel.permissionsFor(bot)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
      return reply({ content: 'I need View Channel, Send Messages and Embed Links in that channel.' });
    }

    createGuildRepository(db).ensure(guild.id);
    const panel = await channel.send({
      embeds: [new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('Server verification')
        .setDescription('Press the button below to receive access to the server.')],
      components: [new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('nika:verify:' + guild.id)
          .setLabel('Verify')
          .setStyle(ButtonStyle.Success)
      )],
      allowedMentions: { parse: [] },
    });
    repo.set(guild.id, channel.id, role.id, panel.id);
    return reply({ content: 'Verification panel posted in ' + channel.toString() + '.' });
  },
};
