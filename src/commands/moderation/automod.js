'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createAutomodRepository } = require('../../database/repositories/automod.repository');
const { createGuildRepository } = require('../../database/repositories/guild.repository');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure NikaBot automatic message protection.')
    .addSubcommand(command => command.setName('status').setDescription('Show AutoMod settings.'))
    .addSubcommand(command => command.setName('enable').setDescription('Enable automatic message protection.'))
    .addSubcommand(command => command.setName('disable').setDescription('Disable automatic message protection.'))
    .addSubcommand(command => command.setName('links').setDescription('Toggle ordinary link filtering.')
      .addBooleanOption(option => option.setName('enabled').setDescription('Block links').setRequired(true)))
    .addSubcommand(command => command.setName('invites').setDescription('Toggle Discord invite filtering.')
      .addBooleanOption(option => option.setName('enabled').setDescription('Block invites').setRequired(true)))
    .addSubcommand(command => command.setName('mention-limit').setDescription('Set the mention spam threshold.')
      .addIntegerOption(option => option.setName('count').setDescription('Mentions allowed per message').setMinValue(2).setMaxValue(50).setRequired(true))),
  guildOnly: true,

  async execute(ctx) {
    const { guild, db, interaction, args, member } = ctx;
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const actor = member || await guild.members.fetch(ctx.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return reply({ content: 'You need Manage Server permission to configure AutoMod.' });
    }
    createGuildRepository(db).ensure(guild.id);
    const repository = createAutomodRepository(db);
    const subcommand = interaction ? interaction.options.getSubcommand() : String(args[0] || 'status').toLowerCase();
    const enabled = interaction ? interaction.options.getBoolean('enabled') : String(args[1] || '').toLowerCase() === 'on';

    if (subcommand === 'enable' || subcommand === 'disable') {
      repository.update(guild.id, { enabled: subcommand === 'enable' ? 1 : 0 });
      return reply({ content: 'AutoMod is now **' + (subcommand === 'enable' ? 'enabled' : 'disabled') + '**.' });
    }
    if (subcommand === 'links' || subcommand === 'invites') {
      const value = enabled ? 1 : 0;
      repository.update(guild.id, subcommand === 'links' ? { blockLinks: value } : { blockInvites: value });
      return reply({ content: (subcommand === 'links' ? 'Link filtering' : 'Invite filtering') + ' is now ' + (enabled ? 'on' : 'off') + '.' });
    }
    if (subcommand === 'mention-limit') {
      const count = interaction ? interaction.options.getInteger('count') : Number(args[1]);
      if (!Number.isInteger(count) || count < 2 || count > 50) return reply({ content: 'Choose a mention limit from 2 to 50.' });
      repository.update(guild.id, { mentionLimit: count });
      return reply({ content: 'Mention spam threshold set to ' + count + '.' });
    }
    const settings = repository.ensure(guild.id);
    return reply({ content: '**NikaBot AutoMod**\nStatus: ' + (settings.enabled ? 'Enabled' : 'Disabled') +
      '\nBlock links: ' + (settings.block_links ? 'On' : 'Off') +
      '\nBlock invites: ' + (settings.block_invites ? 'On' : 'Off') +
      '\nMention limit: ' + settings.mention_limit });
  },
};
