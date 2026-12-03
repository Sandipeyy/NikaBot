'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createSuggestionRepository } = require('../../database/repositories/suggestion.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('suggestion').setDescription('Submit and review community suggestions.')
    .addSubcommand(sub => sub.setName('setup').setDescription('Choose the channel for suggestions.')
      .addChannelOption(option => option.setName('channel').setDescription('Suggestion channel').setRequired(true))
      .addRoleOption(option => option.setName('review-role').setDescription('Role allowed to review suggestions')))
    .addSubcommand(sub => sub.setName('submit').setDescription('Submit a suggestion to the server.')
      .addStringOption(option => option.setName('idea').setDescription('Your suggestion').setRequired(true).setMinLength(5).setMaxLength(1500)))
    .addSubcommand(sub => sub.setName('review').setDescription('Set a suggestion status.')
      .addIntegerOption(option => option.setName('id').setDescription('Suggestion ID').setRequired(true).setMinValue(1))
      .addStringOption(option => option.setName('status').setDescription('Decision').setRequired(true)
        .addChoices({ name: 'Considering', value: 'considering' }, { name: 'Accepted', value: 'accepted' }, { name: 'Rejected', value: 'rejected' }))),
  guildOnly: true,

  async execute(ctx) {
    const { guild, db, interaction, args, member, user } = ctx;
    const repo = createSuggestionRepository(db);
    const sub = interaction ? interaction.options.getSubcommand() : String(args[0] || 'submit').toLowerCase();
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const actor = await guild.members.fetch(user.id);

    if (sub === 'setup') {
      if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) return reply({ content: 'You need Manage Server permission to configure suggestions.' });
      const channel = interaction
        ? interaction.options.getChannel('channel')
        : guild.channels.cache.get(String(args[1] || '').replace(/[<#>]/gu, ''));
      const role = interaction
        ? interaction.options.getRole('review-role')
        : guild.roles.cache.get(String(args[2] || '').replace(/[<@&>]/gu, '')) || null;
      if (!channel || !channel.isTextBased() || !channel.guild) return reply({ content: 'Choose a valid server text channel.' });
      repo.setSettings(guild.id, channel.id, role?.id || null);
      return reply({ content: 'Suggestion channel set to ' + channel.toString() + '.' });
    }

    if (sub === 'submit') {
      const settings = repo.settings(guild.id);
      if (!settings) return reply({ content: 'Suggestions are not configured yet. Ask a server manager to run /suggestion setup.' });
      const idea = interaction ? interaction.options.getString('idea') : args.slice(1).join(' ');
      if (!idea || idea.trim().length < 5 || idea.length > 1500) return reply({ content: 'Your suggestion must be between 5 and 1,500 characters.' });
      const channel = await guild.channels.fetch(settings.channel_id).catch(() => null);
      if (!channel || !channel.isTextBased()) return reply({ content: 'The configured suggestion channel is unavailable. Ask a server manager to update it.' });
      const sent = await channel.send({
        embeds: [{ color: 0x5865f2, title: 'Suggestion', description: idea.trim(), footer: { text: 'Pending review' }, author: { name: user.tag } }],
        allowedMentions: { parse: [] },
      });
      let id;
      try { id = repo.create(guild.id, user.id, idea.trim(), channel.id, sent.id); }
      catch (error) { await sent.delete().catch(() => {}); throw error; }
      await sent.edit({ embeds: [{ color: 0x5865f2, title: 'Suggestion #' + id, description: idea.trim(), footer: { text: 'Pending review' }, author: { name: user.tag } }] }).catch(() => {});
      await sent.react('👍').catch(() => {});
      await sent.react('👎').catch(() => {});
      return reply({ content: 'Your suggestion has been submitted: ' + sent.url });
    }

    if (sub === 'review') {
      const settings = repo.settings(guild.id);
      const allowed = actor.permissions.has(PermissionFlagsBits.ManageGuild) ||
        (settings?.review_role_id && actor.roles.cache.has(settings.review_role_id));
      if (!allowed) return reply({ content: 'You need Manage Server permission or the configured review role.' });
      const id = interaction ? interaction.options.getInteger('id') : Number(args[1]);
      const status = interaction ? interaction.options.getString('status') : String(args[2] || '').toLowerCase();
      if (!['considering', 'accepted', 'rejected'].includes(status)) return reply({ content: 'Choose considering, accepted or rejected.' });
      const suggestion = repo.get(guild.id, id);
      if (!suggestion) return reply({ content: 'Suggestion #' + id + ' was not found.' });
      if (!repo.review(guild.id, id, status)) return reply({ content: 'This suggestion has already been reviewed.' });
      const channel = await guild.channels.fetch(suggestion.channel_id).catch(() => null);
      const message = channel && await channel.messages.fetch(suggestion.message_id).catch(() => null);
      let synced = false;
      if (message) {
        const colors = { considering: 0xfee75c, accepted: 0x57f287, rejected: 0xed4245 };
        try { await message.edit({ embeds: [{ color: colors[status], title: 'Suggestion #' + id, description: suggestion.content, footer: { text: 'Status: ' + status } }] }); synced = true; } catch {}
      }
      return reply({ content: synced ? 'Suggestion #' + id + ' marked ' + status + '.' : 'Suggestion #' + id + ' was updated in the database, but its Discord message could not be updated.' });
    }
    return reply({ content: 'Use /suggestion setup, /suggestion submit or /suggestion review.' });
  },
};
